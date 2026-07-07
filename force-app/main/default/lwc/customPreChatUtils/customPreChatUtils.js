import { LightningElement, wire } from 'lwc';
import getCurrentUser from '@salesforce/apex/UserInfoController.getCurrentUser';
import FirstName from '@salesforce/schema/Contact.FirstName';

export default class PrechatUserInfoSetter extends LightningElement {

    @wire(getCurrentUser)
    wiredUser({ error, data }) {
        console.log("DEBUG: prechatUserInfoSetter: Calling getCurrentUser");
        console.log("DEBUG: prechatUserInfoSetter: returns: " + JSON.stringify(data));
        if (data) {

            // Step 1 - make subset of user data available to the customPreChatForm component
            console.log("DEBUG: prechatUserInfoSetter: Set user data customPreChatForm UI");
            let oUser = { 
                Email: data.Email,
                FirstName: data.FirstName,
                LastName: data.LastName,
                AuthenticatedUser: data.Profile.Name == "AAA Authenticated Portal User" ? true : false
            };
            window.userPortal = oUser;

            // Step 2 - inject values into Embedded Chat hidden pre-chat fields
            console.log("DEBUG: prechatUserInfoSetter: Set user data customPreChatForm component");
            window.addEventListener("onEmbeddedMessagingReady", () => {
                console.log("DEBUG: prechatUserInfoSetter: onEmbeddedMessagingReady triggered, calling setHiddenPrechatFields");
                console.log("DEBUG: Id=" + data.Id);
                embeddedservice_bootstrap.prechatAPI.setHiddenPrechatFields( {
                        inputUserPortalId : data.Id,
                        inputUserEmail : data.Email,
                        inputUserFirstName : data.FirstName,
                        inputUserLastName : data.LastName,
                        inputUserProfile : data.Profile.Name
                });
            });
        } else if (error) {
            console.error('ERROR: prechatUserInfoSetter: Failed to retrieve user info: ', error);
        }
    }
}