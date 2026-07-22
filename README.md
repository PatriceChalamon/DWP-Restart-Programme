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
| `consumerKey` | OAuth Consumer Key from the `DWPAgentforceAPI` External Client App |
| `consumerSecret` | OAuth Consumer Secret from the `DWPAgentforceAPI` External Client App |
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
| `consumerKey` | OAuth Consumer Key from the `DWPAgentforceAPI` External Client App |
| `consumerSecret` | OAuth Consumer Secret from the `DWPAgentforceAPI` External Client App |
| `agentName` | Display name (default: `Agent Hope`) |
| `themeColor` | Hex colour for the header |
| `allowVoiceMode` | Enable voice mode (default: `true`) |
| `avatarSpeakingSrc` | URL to a speaking video used as the avatar when the agent responds |

---

## External Client App Setup: `DWPAgentforceAPI`

Both chat components authenticate against the Agentforce Agent API using the `DWPAgentforceAPI` External Client App. Follow these steps to retrieve the credentials and configure the components.

### 1. Retrieve the Consumer Key and Secret

1. In Salesforce Setup, go to **App Manager**.
2. Find **DWPAgentforceAPI** and click **View**.
3. Under **Consumer Details**, click **Manage Consumer Details** (you may need to verify your identity).
4. Copy the **Consumer Key** and **Consumer Secret**.

> The `DWPAgentforceAPI` app is source-controlled at [force-app/main/default/externalClientApps/DWPAgentforceAPI.eca-meta.xml](force-app/main/default/externalClientApps/DWPAgentforceAPI.eca-meta.xml). Note that the Consumer Key and Secret are **not** stored in source — they must be retrieved from the org directly and must never be committed to version control.

### 2. Configure OAuth Scopes

The External Client App must have the following OAuth scopes enabled to allow the Apex controller to call the Agentforce Agent API:

- `Manage user data via APIs (api)`
- `Perform requests at any time (refresh_token, offline_access)`
- `Access the identity URL service (id, profile, email, address, phone)`

To add or verify these scopes, open the app in App Manager, click **Edit**, and update the **Selected OAuth Scopes** list.

### 3. Set Up Remote Site Settings

The `MessengerChatController` Apex class calls the Agentforce API over HTTPS. Add the following Remote Site Settings if not already present (**Setup > Remote Site Settings**):

| Name | URL |
|---|---|
| `SalesforceAPI` | `https://api.salesforce.com` |
| `SalesforceLogin` | `https://login.salesforce.com` |

### 4. Add the Credentials to the Component

In **Experience Builder** (for Experience Cloud pages) or **Lightning App Builder** (for Lightning pages):

1. Drop `messengerChat` or `messengerChatPortal` onto the page.
2. In the component properties panel, paste the **Consumer Key** into `Consumer Key` and the **Consumer Secret** into `Consumer Secret`.
3. Enter the **Agent ID** — this is the ID of the Agentforce agent found in **Setup > Agents**, in the agent's URL or detail page.
4. Save and publish the page.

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
