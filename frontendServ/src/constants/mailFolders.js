// src/constants/mailFolders.js
export const MAIL_FOLDERS = {
    INBOX: 'inbox',
    SENT: 'sent',
    DRAFTS: 'drafts',
    TRASH: 'trash',
  };
  
  export const FOLDER_LABELS = {
    [MAIL_FOLDERS.INBOX]: 'Boîte de réception',
    [MAIL_FOLDERS.SENT]: 'Envoyés',
    [MAIL_FOLDERS.DRAFTS]: 'Brouillons',
    [MAIL_FOLDERS.TRASH]: 'Corbeille',
  };
  
  export const FOLDER_ICONS = {
    [MAIL_FOLDERS.INBOX]: '📥',
    [MAIL_FOLDERS.SENT]: '📤',
    [MAIL_FOLDERS.DRAFTS]: '📝',
    [MAIL_FOLDERS.TRASH]: '🗑️',
  };