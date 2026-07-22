# DWP Restart Programme

This Salesforce project delivers the DWP Restart Programme demo org — a citizen-facing Experience Cloud portal that showcases job search, CV assistance, and AI-powered guidance built on Salesforce and Agentforce. It includes a suite of custom Lightning Web Components styled to UK Government Design System standards, along with Agentforce chat components that let citizens converse with an AI agent directly within the portal.

---

## Agentforce Chat Components

Two LWC components power the AI chat experience. Both connect to Agentforce through the `DWPAgentforceAPI` External Client App and require a **Consumer Key** and **Consumer Secret** to authenticate.

### `messengerChat` — Agentforce Messenger Chat

A floating chat bubble that expands into a full chat window. Supports text mode, voice mode (browser Speech API), search-bar mode, file attachments, dark mode, and drag-to-reposition. Available on Lightning App/Record/Home pages and Experience Cloud pages.

**Key properties (set in Experience Builder or the Lightning App Builder):**

| Property | Description |
|---|---|
| `agentId` | The ID of the Agentforce agent to connect to |
| `agentName` | Display name shown in the chat header (default: `Agent Hope`) |
| `themeColor` | Hex colour for the header and user message bubbles (default: `#1d70b8`) |
| `allowVoiceMode` | Enable the voice input/output toggle |
| `searchMode` | Render as a search bar that opens a chat modal on submit |
| `welcomeMessage` | Opening message shown when the chat window first loads |

### `messengerChatPortal` — Full-Screen Chat Portal

A full-width portal-style interface designed for Experience Cloud pages. Presents an avatar alongside a persistent chat transcript and supports both chat and voice modes. Users choose their preferred mode through an initial triage screen before the conversation starts.

**Key properties:**

| Property | Description |
|---|---|
| `agentId` | The ID of the Agentforce agent |
| `agentName` | Display name (default: `Agent Hope`) |
| `themeColor` | Hex colour for the header |
| `allowVoiceMode` | Enable voice mode (default: `true`) |
| `avatarSpeakingSrc` | URL to a speaking video used as the avatar when the agent responds |

---

## External Client App Setup: `DWPAgentforceAPI`

Both chat components authenticate against the Agentforce Agent API using the `DWPAgentforceAPI` External Client App. Credentials are stored **server-side only** in the `AgentforceConfig__mdt` Custom Metadata Type — they are never sent to the browser.

### 1. Configure OAuth Scopes on the External Client App

The External Client App must have the following OAuth scopes enabled:

- `Manage user data via APIs (api)`
- `Perform requests at any time (refresh_token, offline_access)`
- `Access the identity URL service (id, profile, email, address, phone)`

To verify or add scopes: **Setup > App Manager > DWPAgentforceAPI > Edit > Selected OAuth Scopes**.

### 2. Set Up Remote Site Settings

Add the following if not already present (**Setup > Remote Site Settings**):

| Name | URL |
|---|---|
| `SalesforceAPI` | `https://api.salesforce.com` |
| `SalesforceLogin` | `https://login.salesforce.com` |

### 3. Store Credentials in Custom Metadata

Credentials are read by `MessengerChatController` from the `AgentforceConfig__mdt` record named `DWP_Restart_Programme`. To set them:

1. Deploy the metadata in this repo (which creates the `AgentforceConfig__mdt` type and a placeholder record).
2. In Salesforce Setup, go to **Custom Metadata Types > Agentforce Config > Manage Records**.
3. Edit the **DWP Restart Programme** record and replace the placeholder values with the real **Consumer Key** and **Consumer Secret** from `DWPAgentforceAPI`.
   - To find the credentials: **Setup > App Manager > DWPAgentforceAPI > View > Manage Consumer Details**.
4. Save. The credentials now live entirely on the server — they are never exposed to the browser or stored in source control.

> **Security note:** Custom Metadata `Text` fields are stored in plaintext and are retrievable by anyone with Metadata API access. A more secure future improvement would be to replace this with a [Named Credential](https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_callouts_named_credentials.htm) backed by an External Credential using the `client_credentials` OAuth flow. That approach encrypts the secret at rest, makes it unreadable after saving, and eliminates the manual token-acquisition logic in `MessengerChatController` entirely.

### 4. Add the Component to a Page

In **Experience Builder** or **Lightning App Builder**:

1. Drop `messengerChat`, `messengerChatFull`, or `messengerChatPortal` onto the page.
2. Set the **Agent ID** — found in **Setup > Agents**, in the agent's URL or detail page.
3. Save and publish. No credentials are needed in the component properties.

---

## Other Notable Components

| Component | Purpose |
|---|---|
| `dwpHeroBanner` / `dwpHeroBannerSimple` | Hero banner for the DWP portal home page |
| `dwpJobSearchHomeHero` / `dwpJobSearchResultsLayout` | Job search entry point and results layout |
| `dwpCVDownload` / `dwpCVTaskList` | CV management and task checklist |
| `dwpStartingPointTiles` / `dwpThreeColumnCards` | Navigation tiles and feature cards |
| `govHeader` / `govFooterIHT` | UK GDS-styled header and footer |
| `customPreChatForm` | Pre-chat form for the Messaging channel |
