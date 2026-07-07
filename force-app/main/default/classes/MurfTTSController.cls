public without sharing class MurfTTSController {
    @AuraEnabled(cacheable=false)
    public static String callMurfTTS(String text, String murfApiKey, String voiceId, String model) {
        try {
            if (String.isBlank(text)) {
                throw new IllegalArgumentException('Text cannot be empty');
            }
            if (String.isBlank(murfApiKey)) {
                throw new AuraHandledException('Murf API Key is required.');
            }
            
            // Set defaults
            if (String.isBlank(voiceId)) {
                voiceId = 'Freddie';  // Changed from Matthew
            }
            
            System.debug('=== MURF TTS API CALL ===');
            System.debug('Voice ID: ' + voiceId);
            System.debug('Model Version: GEN2');
            System.debug('Text: ' + text.substring(0, Math.min(100, text.length())));
            
            Http http = new Http();
            HttpRequest req = new HttpRequest();
            req.setEndpoint('https://api.murf.ai/v1/speech/generate');
            req.setMethod('POST');
            req.setHeader('Content-Type', 'application/json');
            req.setHeader('api-key', murfApiKey);
            req.setTimeout(120000);
            
            // CRITICAL: Must use GEN2, NOT the model parameter!
            Map<String, Object> bodyMap = new Map<String, Object>{
                'text' => text,
                'voiceId' => voiceId,
                'modelVersion' => 'GEN2',  // HARDCODED - DO NOT USE model parameter!
                'multiNativeLocale' => 'en-US'
            };
            
            String jsonBody = JSON.serialize(bodyMap);
            System.debug('Request Body: ' + jsonBody);
            req.setBody(jsonBody);
            
            HttpResponse res = http.send(req);
            Integer statusCode = res.getStatusCode();
            String responseBody = res.getBody();
            
            System.debug('Response Status: ' + statusCode);
            System.debug('Response Body: ' + responseBody);
            
            if (statusCode == 200) {
                Map<String, Object> result = (Map<String, Object>) JSON.deserializeUntyped(responseBody);
                
                if (result.containsKey('audioFile')) {
                    String audioUrl = (String) result.get('audioFile');
                    System.debug('✓ Audio URL: ' + audioUrl);
                    return audioUrl;
                } else {
                    throw new AuraHandledException('No audioFile in response');
                }
            } else {
                throw new AuraHandledException('Murf API error (' + statusCode + '): ' + responseBody);
            }
            
        } catch (Exception e) {
            System.debug('✗ Exception: ' + e.getMessage());
            throw new AuraHandledException('TTS error: ' + e.getMessage());
        }
    }
}