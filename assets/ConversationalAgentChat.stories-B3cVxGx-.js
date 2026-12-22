import{j as t}from"./jsx-runtime-C5WNSv3b.js";import{U as x}from"./index-BzV5yCXN.js";import{r as b}from"./iframe-C3emz0zn.js";import{C as w,a as D}from"./ConversationalAgentChat-Cuo0hZzB.js";import"./ConversationalAgentChat-CMaN-fMw.js";import"./preload-helper-PPVm8Dsz.js";import"./index-BFhZg6U8.js";import"./alert-DRBiC-QN.js";import"./button-BRxYooOv.js";import"./sonner-Nkj-hGOy.js";import"./command-B9p4259r.js";import"./portal-container-oEYyCrlb.js";import"./index-4CRIgEhB.js";import"./index-BKYKugQ7.js";import"./Combination-Rzx0WZwZ.js";import"./tslib.es6-DOyTwyrN.js";import"./badge-DQL-wq4I.js";import"./x-BJdrsqV6.js";import"./input-AI_blXLa.js";import"./form-field-CmPRi0-i.js";import"./textarea-B9GsKaR-.js";import"./index-C_EDv8-E.js";import"./circle-eEHe_Q6M.js";import"./index-BrK9VL1m.js";import"./client-DcCXAjfD.js";import"./compiler-runtime-DJ3_1orC.js";import"./collapsible-Pqigvd8U.js";import"./index-faVHQQZm.js";const I=({baseUrl:e,orgName:r,tenantName:o,secret:n,...C})=>{const[v,h]=b.useState({sdk:null,error:null});b.useEffect(()=>{if(!e||!r||!o||!n)return;let m=!1;return(async()=>{try{const a=e.match(/^https?:\/\//)?e:`https://${e}`,y=new x({baseUrl:a,orgName:r,tenantName:o,secret:n});await y.initialize(),m||h({sdk:y,error:null})}catch(a){m||h({sdk:null,error:a instanceof Error?a.message:"Failed to initialize SDK"})}})(),()=>{m=!0}},[e,r,o,n]);const{sdk:g,error:f}=v;return!e||!r||!o||!n?t.jsx("div",{style:{padding:24,color:"#666"},children:"Please provide baseUrl, orgName, tenantName, and secret in the controls panel below."}):f?t.jsxs("div",{style:{padding:24,color:"#d32f2f"},children:["SDK initialization failed: ",f]}):g?t.jsx(D,{sdk:g,...C}):t.jsx("div",{style:{padding:24},children:"Initializing SDK..."})},ee={title:"Components/ConversationalAgentChat",component:I,decorators:[e=>t.jsx("div",{style:{height:"600px"},children:t.jsx(e,{})})],parameters:{layout:"padded",docs:{description:{component:`
A React chat widget for UiPath conversational agents.

For installation, peer dependencies and usage, see the [Conversational Agent Chat docs](https://uipath.github.io/uipath-typescript/react-widgets/conversational-agent-chat/).`}}},tags:["autodocs"],argTypes:{baseUrl:{description:"UiPath API base URL",control:"text",table:{category:"SDK Configuration"}},orgName:{description:"UiPath organization name",control:"text",table:{category:"SDK Configuration"}},tenantName:{description:"UiPath tenant name",control:"text",table:{category:"SDK Configuration"}},secret:{description:"UiPath API secret for authentication",control:"text",table:{category:"SDK Configuration"}},agentId:{description:"ID of the conversational agent to use",control:"number"},folderId:{description:"ID of the folder containing the agent",control:"number"},locale:{description:"Locale for the chat UI",control:"select",options:["en","es","pt","de","fr","ja","ko","ru","tr","zh-CN","zh-TW","pt-BR","es-MX"]},theme:{description:"Visual theme for the chat UI",control:"select",options:["light","dark","light-hc","dark-hc","future-light","future-dark"]},mode:{description:"Chat layout mode",control:"select",options:Object.values(w)},renderer:{description:"Apollo chat renderer",control:"inline-radio",options:["material","wind"]},compactMode:{description:"Denser layout for narrow panels such as debug chats",control:"boolean"},readOnly:{description:"When true, disables user input",control:"boolean"},overrideLabels:{description:"Override default labels for title, footer disclaimer, and input placeholder",control:"object"},existingConversationId:{description:"Load an existing conversation by ID instead of creating a new one on first message",control:"text"},externalUserId:{description:"External User ID sent on the x-uipath-external-user-id header (and matching WebSocket query param). Required when authenticating via an app-scoped external app (client credential grant).",control:"text"},firstRunExperience:{description:"Override the first-run experience. When omitted, derived from agent appearance data.",control:"object"},disabledFeatures:{description:"Override which features are disabled. Merged with defaults (fullScreen, preview, close are always disabled).",control:"object"},allowedAttachments:{description:"File types users can attach and the max size in bytes. Defaults to DEFAULT_ALLOWED_ATTACHMENTS.",control:"object"}},args:{baseUrl:"cloud.uipath.com",orgName:"",tenantName:"",secret:"",agentId:0,folderId:0,locale:"en",theme:"light",mode:w.Embedded,renderer:"material",compactMode:!1,readOnly:!1,overrideLabels:void 0,existingConversationId:void 0,externalUserId:void 0,firstRunExperience:void 0,disabledFeatures:void 0,allowedAttachments:void 0}},s={parameters:{docs:{description:{story:"Default conversational agent chat. Fill in the SDK configuration, agent ID, and folder ID in the controls panel to start chatting."}}}},i={args:{theme:"dark"},parameters:{docs:{description:{story:"Chat widget using the dark theme."}}}},d={args:{readOnly:!0},parameters:{docs:{description:{story:"Chat widget in read-only mode with user input disabled."}}}},c={args:{overrideLabels:{title:"Support Assistant",footerDisclaimer:"Responses are AI-generated and may be inaccurate.",inputPlaceholder:"Describe your issue..."}},parameters:{docs:{description:{story:"Chat widget with custom title, footer disclaimer, and input placeholder."}}}},l={args:{existingConversationId:"your-conversation-id-here"},parameters:{docs:{description:{story:"Load an existing conversation by ID. Replace the conversation ID in the controls panel with a real one to test."}}}},p={args:{firstRunExperience:{title:"Welcome to Support",description:"I can help you troubleshoot issues and answer questions.",suggestions:[{label:"Check order status",prompt:"What is the status of my order?"},{label:"Reset password",prompt:"How do I reset my password?"},{label:"Contact support",prompt:"I need to speak with a human agent"}]}},parameters:{docs:{description:{story:"Chat widget with a custom first-run experience including title, description, and suggestion chips."}}}},u={args:{disabledFeatures:{attachments:!0,history:!0,settings:!0,newChat:!0}},parameters:{docs:{description:{story:"Chat widget with attachments, history, settings, and new chat features disabled."}}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: "Default conversational agent chat. Fill in the SDK configuration, agent ID, and folder ID in the controls panel to start chatting."
      }
    }
  }
}`,...s.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    theme: "dark"
  },
  parameters: {
    docs: {
      description: {
        story: "Chat widget using the dark theme."
      }
    }
  }
}`,...i.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    readOnly: true
  },
  parameters: {
    docs: {
      description: {
        story: "Chat widget in read-only mode with user input disabled."
      }
    }
  }
}`,...d.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    overrideLabels: {
      title: "Support Assistant",
      footerDisclaimer: "Responses are AI-generated and may be inaccurate.",
      inputPlaceholder: "Describe your issue..."
    }
  },
  parameters: {
    docs: {
      description: {
        story: "Chat widget with custom title, footer disclaimer, and input placeholder."
      }
    }
  }
}`,...c.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    existingConversationId: "your-conversation-id-here"
  },
  parameters: {
    docs: {
      description: {
        story: "Load an existing conversation by ID. Replace the conversation ID in the controls panel with a real one to test."
      }
    }
  }
}`,...l.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    firstRunExperience: {
      title: "Welcome to Support",
      description: "I can help you troubleshoot issues and answer questions.",
      suggestions: [{
        label: "Check order status",
        prompt: "What is the status of my order?"
      }, {
        label: "Reset password",
        prompt: "How do I reset my password?"
      }, {
        label: "Contact support",
        prompt: "I need to speak with a human agent"
      }]
    }
  },
  parameters: {
    docs: {
      description: {
        story: "Chat widget with a custom first-run experience including title, description, and suggestion chips."
      }
    }
  }
}`,...p.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    disabledFeatures: {
      attachments: true,
      history: true,
      settings: true,
      newChat: true
    }
  },
  parameters: {
    docs: {
      description: {
        story: "Chat widget with attachments, history, settings, and new chat features disabled."
      }
    }
  }
}`,...u.parameters?.docs?.source}}};const te=["Default","DarkTheme","ReadOnly","CustomLabels","ExistingConversation","CustomFirstRun","DisabledFeatures"];export{p as CustomFirstRun,c as CustomLabels,i as DarkTheme,s as Default,u as DisabledFeatures,l as ExistingConversation,d as ReadOnly,te as __namedExportsOrder,ee as default};
