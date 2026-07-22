public without sharing class MessengerChatController {
    private static final String API_ENDPOINT = 'https://api.salesforce.com/einstein/ai-agent/v1';
    private static String AUTH_ENDPOINT {
        get { return URL.getOrgDomainUrl().toExternalForm() + '/services/oauth2/token'; }
    }

    private static String cachedAccessToken;
    private static Long tokenExpiration = 0;

    @AuraEnabled(cacheable=true)
    public static String getOrgDomain() {
        return URL.getOrgDomainUrl().toExternalForm();
    }

    @AuraEnabled(cacheable=false)
    public static String initializeAgentSession(String agentId) {
        if (String.isBlank(agentId)) {
            throw new AuraHandledException('Agent ID cannot be blank');
        }
        try {
            String accessToken = getAccessToken();
            String endpoint = API_ENDPOINT + '/agents/' + agentId + '/sessions';

            HttpRequest req = new HttpRequest();
            req.setEndpoint(endpoint);
            req.setMethod('POST');
            req.setHeader('Content-Type', 'application/json');
            req.setHeader('Authorization', 'Bearer ' + accessToken);

            Map<String, Object> payload = new Map<String, Object>{
                'externalSessionKey'    => generateUUID(),
                'instanceConfig'        => new Map<String, Object>{ 'endpoint' => URL.getOrgDomainUrl().toExternalForm() },
                'streamingCapabilities' => new Map<String, Object>{ 'chunkTypes' => new List<String>{ 'Text' } },
                'bypassUser'            => true
            };
            req.setBody(JSON.serialize(payload));

            HttpResponse res = new Http().send(req);
            if (res.getStatusCode() == 200 || res.getStatusCode() == 201) {
                Map<String, Object> result = (Map<String, Object>)JSON.deserializeUntyped(res.getBody());
                String sessionId = (String)result.get('sessionId');
                if (String.isBlank(sessionId)) {
                    throw new AuraHandledException('No sessionId returned');
                }
                return sessionId;
            }
            throw new AuraHandledException('Session init failed (' + res.getStatusCode() + '): ' + res.getBody());
        } catch (AuraHandledException e) {
            throw e;
        } catch (Exception e) {
            throw new AuraHandledException('Error initializing session: ' + e.getMessage());
        }
    }

    @AuraEnabled(cacheable=false)
    public static String getAgentRecommendation(String sessionId, String message) {
        if (String.isBlank(sessionId) || String.isBlank(message)) {
            throw new AuraHandledException('Session ID and message cannot be blank');
        }
        try {
            String accessToken = getAccessToken();
            Integer seq = incrementSequence(sessionId);

            HttpRequest req = new HttpRequest();
            req.setEndpoint(API_ENDPOINT + '/sessions/' + sessionId + '/messages');
            req.setMethod('POST');
            req.setHeader('Content-Type', 'application/json');
            req.setHeader('Authorization', 'Bearer ' + accessToken);
            req.setTimeout(120000);

            Map<String, Object> messagePayload = new Map<String, Object>{
                'message'   => new Map<String, Object>{ 'sequenceId' => seq, 'type' => 'Text', 'text' => message },
                'variables' => new List<Object>()
            };
            req.setBody(JSON.serialize(messagePayload));

            HttpResponse res = new Http().send(req);
            if (res.getStatusCode() == 200) {
                Map<String, Object> result = (Map<String, Object>)JSON.deserializeUntyped(res.getBody());
                List<Object> msgs = (List<Object>)result.get('messages');
                return msgs.isEmpty() ? '' : (String)((Map<String, Object>)msgs.get(0)).get('message');
            }
            throw new AuraHandledException('Agent response failed (' + res.getStatusCode() + '): ' + res.getBody());
        } catch (AuraHandledException e) {
            throw e;
        } catch (Exception e) {
            throw new AuraHandledException('Error getting agent response: ' + e.getMessage());
        }
    }

    @AuraEnabled(cacheable=false)
    public static String endAgentSession(String sessionId) {
        if (String.isBlank(sessionId)) {
            throw new AuraHandledException('Session ID cannot be blank');
        }
        try {
            String accessToken = getAccessToken();

            HttpRequest req = new HttpRequest();
            req.setEndpoint(API_ENDPOINT + '/sessions/' + sessionId);
            req.setMethod('DELETE');
            req.setHeader('Authorization', 'Bearer ' + accessToken);
            req.setHeader('x-session-end-reason', 'UserRequest');
            req.setHeader('Content-Type', 'application/json');
            req.setBody('{}');

            HttpResponse res = new Http().send(req);
            if (seqIds.containsKey(sessionId)) {
                seqIds.remove(sessionId);
            }
            return (res.getStatusCode() == 204) ? 'Session ended' : 'End error (' + res.getStatusCode() + '): ' + res.getBody();
        } catch (AuraHandledException e) {
            throw e;
        } catch (Exception e) {
            throw new AuraHandledException('Error ending session: ' + e.getMessage());
        }
    }

    private static String getAccessToken() {
        Long currentTime = System.currentTimeMillis() / 1000;
        if (String.isNotBlank(cachedAccessToken) && tokenExpiration > currentTime + 60) {
            return cachedAccessToken;
        }

        AgentforceConfig__mdt config = [
            SELECT ConsumerKey__c, ConsumerSecret__c
            FROM AgentforceConfig__mdt
            WHERE DeveloperName = 'DWP_Restart_Programme'
            LIMIT 1
        ];

        if (String.isBlank(config.ConsumerKey__c) || String.isBlank(config.ConsumerSecret__c)) {
            throw new AuraHandledException('Agentforce credentials are not configured. Update the DWP_Restart_Programme Custom Metadata record.');
        }

        try {
            HttpRequest req = new HttpRequest();
            req.setEndpoint(AUTH_ENDPOINT);
            req.setMethod('POST');
            req.setHeader('Content-Type', 'application/x-www-form-urlencoded');
            req.setTimeout(30000);
            req.setBody(
                'grant_type=client_credentials' +
                '&client_id=' + EncodingUtil.urlEncode(config.ConsumerKey__c, 'UTF-8') +
                '&client_secret=' + EncodingUtil.urlEncode(config.ConsumerSecret__c, 'UTF-8')
            );

            HttpResponse res = new Http().send(req);
            if (res.getStatusCode() == 200) {
                Map<String, Object> tokenResponse = (Map<String, Object>)JSON.deserializeUntyped(res.getBody());
                cachedAccessToken = (String)tokenResponse.get('access_token');
                if (String.isBlank(cachedAccessToken)) {
                    throw new AuraHandledException('No access_token returned in authentication response');
                }
                Integer expiresIn = tokenResponse.containsKey('expires_in')
                    ? Integer.valueOf(tokenResponse.get('expires_in'))
                    : 1800;
                tokenExpiration = currentTime + expiresIn;
                return cachedAccessToken;
            }
            throw new AuraHandledException('Authentication failed: ' + res.getStatusCode() + ' ' + res.getBody());
        } catch (AuraHandledException e) {
            throw e;
        } catch (Exception e) {
            throw new AuraHandledException('Error authenticating: ' + e.getMessage());
        }
    }

    @AuraEnabled(cacheable=false)
    public static String uploadFile(String base64Data, String filename, String mimeType) {
        try {
            if (String.isBlank(base64Data) || String.isBlank(filename)) {
                throw new AuraHandledException('File data and filename are required');
            }
            ContentVersion cv = new ContentVersion();
            cv.Title = filename;
            cv.PathOnClient = filename;
            cv.VersionData = EncodingUtil.base64Decode(base64Data);
            cv.IsMajorVersion = true;
            insert cv;
            cv = [SELECT ContentDocumentId FROM ContentVersion WHERE Id = :cv.Id LIMIT 1];
            return cv.ContentDocumentId;
        } catch (Exception e) {
            throw new AuraHandledException('Error uploading file: ' + e.getMessage());
        }
    }

    @AuraEnabled(cacheable=false)
    public static String saveChatTranscript(String messages) {
        return null;
    }

    @AuraEnabled(cacheable=false)
    public static String addMessageToConversation(String sessionId, String message, Boolean isFromUser) {
        return null;
    }

    private static Map<String,Integer> seqIds = new Map<String,Integer>();
    private static Integer incrementSequence(String sessionId) {
        Integer seq = seqIds.containsKey(sessionId) ? seqIds.get(sessionId) + 1 : 1;
        seqIds.put(sessionId, seq);
        return seq;
    }

    private static String generateUUID() {
        return UUID.randomUUID().toString();
    }
}
