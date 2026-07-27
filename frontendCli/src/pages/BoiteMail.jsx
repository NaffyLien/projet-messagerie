import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { 
  Inbox, Send, FileText, Trash2, RefreshCw, Search, AlertCircle, 
  RotateCcw, Star, ChevronLeft, ChevronRight, Filter, 
  MoreVertical, CheckSquare, Square, Paperclip, Reply, ReplyAll,
  Forward, Archive, Move, Clock, User, Users, ArrowLeft,
  Printer, Download, Flag
} from "lucide-react";
import { listeEmails, getConversation, supprimerEmail, restaurerEmail } from "../api/emails";

const LIBELLES = {
  recu: { label: "Boîte de réception", icone: Inbox },
  envoye: { label: "Envoyés", icone: Send },
  brouillon: { label: "Brouillons", icone: FileText },
  corbeille: { label: "Corbeille", icone: Trash2 },
};

export default function BoiteMail() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const typeEmail = searchParams.get("type") || "recu";

  const [emails, setEmails] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [recherche, setRecherche] = useState("");
  const [selectedEmails, setSelectedEmails] = useState(new Set());
  const [selectAll, setSelectAll] = useState(false);

  const [emailSelectionne, setEmailSelectionne] = useState(null);
  const [conversation, setConversation] = useState([]);
  const [chargementConversation, setChargementConversation] = useState(false);
  const [vueLecture, setVueLecture] = useState(false);

  const { label, icone: Icone } = LIBELLES[typeEmail] || LIBELLES.recu;

  async function charger() {
    setChargement(true);
    setErreur("");
    try {
      const data = await listeEmails({
        type_email: typeEmail,
        recherche: recherche || undefined,
      });
      setEmails(data);
      setSelectedEmails(new Set());
      setSelectAll(false);
    } catch (err) {
      setErreur("Impossible de charger les emails");
    } finally {
      setChargement(false);
    }
  }

  useEffect(() => {
    charger();
  }, [typeEmail]);

  useEffect(() => {
    const timer = setTimeout(() => {
      charger();
    }, 400);
    return () => clearTimeout(timer);
  }, [recherche]);

  function handleClicEmail(email) {
    if (typeEmail === "brouillon") {
      navigate("/nouveau", {
        state: {
          brouillonId: email.id,
          replyTo: email.destinataire,
          subject: email.sujet,
          corpsInitial: email.corps,
        },
      });
    } else {
      ouvrirConversation(email);
      setVueLecture(true);
    }
  }

  async function ouvrirConversation(email) {
    setEmailSelectionne(email);
    setChargementConversation(true);
    setConversation([]);
    try {
      const data = await getConversation(email.id);
      setConversation(data);
    } catch (err) {
      setConversation([email]);
    } finally {
      setChargementConversation(false);
    }
  }

  async function handleSupprimer(e, email) {
    e.stopPropagation();
    const message =
      typeEmail === "corbeille"
        ? "Supprimer définitivement cet email ? Cette action est irréversible."
        : "Déplacer cet email vers la corbeille ?";
    if (!window.confirm(message)) return;

    try {
      await supprimerEmail(email.id);
      if (vueLecture) {
        setVueLecture(false);
        setEmailSelectionne(null);
      }
      charger();
    } catch (err) {
      alert("Impossible de supprimer cet email");
    }
  }

  async function handleRestaurer(e, email) {
    e.stopPropagation();
    try {
      await restaurerEmail(email.id);
      if (vueLecture) {
        setVueLecture(false);
        setEmailSelectionne(null);
      }
      charger();
    } catch (err) {
      alert("Impossible de restaurer cet email");
    }
  }

  const toggleSelectEmail = (emailId, e) => {
    e.stopPropagation();
    const newSelected = new Set(selectedEmails);
    if (newSelected.has(emailId)) {
      newSelected.delete(emailId);
    } else {
      newSelected.add(emailId);
    }
    setSelectedEmails(newSelected);
    setSelectAll(newSelected.size === emails.length);
  };

  const toggleSelectAll = () => {
    if (selectAll) {
      setSelectedEmails(new Set());
    } else {
      setSelectedEmails(new Set(emails.map(e => e.id)));
    }
    setSelectAll(!selectAll);
  };

  const truncateText = (text, maxLength = 60) => {
    if (!text) return "";
    return text.length > maxLength ? text.substring(0, maxLength) + "..." : text;
  };

  const getInitials = (name) => {
    if (!name) return "?";
    const parts = name.split(" ");
    if (parts.length >= 2) {
      return parts[0][0].toUpperCase() + parts[1][0].toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const getAvatarColor = (name) => {
    const colors = [
      "bg-blue-500", "bg-green-500", "bg-purple-500", 
      "bg-pink-500", "bg-orange-500", "bg-teal-500",
      "bg-indigo-500", "bg-red-500", "bg-yellow-600",
      "bg-cyan-500", "bg-rose-500", "bg-emerald-500"
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  // Fonction pour revenir à la liste
  const retourListe = () => {
    setVueLecture(false);
    setEmailSelectionne(null);
  };

  // Rendu de la vue de lecture (comme Gmail)
  if (vueLecture && emailSelectionne) {
    return (
      <div className="h-full flex flex-col bg-white">
        {/* Barre de navigation supérieure - comme Gmail */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center gap-3">
            <button 
              onClick={retourListe}
              className="p-1.5 hover:bg-gray-200 rounded-full transition-colors"
            >
              <ArrowLeft size={20} className="text-gray-600" />
            </button>
            <span className="text-sm font-medium text-gray-700">Boîte de réception</span>
          </div>
          <div className="flex items-center gap-1">
            <button className="p-1.5 hover:bg-gray-200 rounded-full transition-colors">
              <Archive size={18} className="text-gray-600" />
            </button>
            <button className="p-1.5 hover:bg-gray-200 rounded-full transition-colors">
              <Trash2 size={18} className="text-gray-600" />
            </button>
            <button className="p-1.5 hover:bg-gray-200 rounded-full transition-colors">
              <MoreVertical size={18} className="text-gray-600" />
            </button>
          </div>
        </div>

        {/* En-tête de l'email */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h2 className="text-xl font-medium text-gray-900 mb-2">
                {emailSelectionne.sujet || "(sans sujet)"}
              </h2>
              <div className="flex items-center gap-3">
                <div className={`flex-shrink-0 w-10 h-10 rounded-full ${getAvatarColor(emailSelectionne.expediteur)} flex items-center justify-center text-white text-sm font-medium`}>
                  {getInitials(emailSelectionne.expediteur)}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{emailSelectionne.expediteur}</p>
                  <p className="text-sm text-gray-500">
                    À : {emailSelectionne.destinataire}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500 whitespace-nowrap">
                {new Date(emailSelectionne.date_envoi).toLocaleString("fr-FR", {
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
              <button className="p-1.5 hover:bg-gray-100 rounded-full transition-colors">
                <Star size={18} className="text-gray-400" />
              </button>
              <button className="p-1.5 hover:bg-gray-100 rounded-full transition-colors">
                <Printer size={18} className="text-gray-400" />
              </button>
            </div>
          </div>
        </div>

        {/* Barre d'actions de l'email */}
        <div className="flex items-center gap-2 px-6 py-2 border-b border-gray-200 bg-gray-50">
          <button
            onClick={() => {
              navigate("/nouveau", {
                state: {
                  replyTo: emailSelectionne.expediteur,
                  subject: `Re: ${emailSelectionne.sujet || ""}`,
                  parentId: emailSelectionne.id,
                },
              });
            }}
            className="flex items-center gap-2 px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          >
            <Reply size={16} />
            Répondre
          </button>
          <button className="flex items-center gap-2 px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
            <ReplyAll size={16} />
            Répondre à tous
          </button>
          <button className="flex items-center gap-2 px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
            <Forward size={16} />
            Transférer
          </button>
          <div className="h-6 w-px bg-gray-300 mx-1"></div>
          <button className="p-1.5 hover:bg-gray-200 rounded-full transition-colors">
            <Flag size={16} className="text-gray-500" />
          </button>
          <button className="p-1.5 hover:bg-gray-200 rounded-full transition-colors">
            <Download size={16} className="text-gray-500" />
          </button>
          <button 
            onClick={(e) => handleSupprimer(e, emailSelectionne)}
            className="p-1.5 hover:bg-gray-200 rounded-full transition-colors"
          >
            <Trash2 size={16} className="text-gray-500" />
          </button>
          {typeEmail === "corbeille" && (
            <button 
              onClick={(e) => handleRestaurer(e, emailSelectionne)}
              className="p-1.5 hover:bg-gray-200 rounded-full transition-colors"
            >
              <RotateCcw size={16} className="text-gray-500" />
            </button>
          )}
        </div>

        {/* Corps de l'email */}
        <div className="flex-1 overflow-y-auto p-6">
          {chargementConversation ? (
            <div className="flex items-center justify-center h-32">
              <RefreshCw size={28} className="animate-spin text-blue-500" />
            </div>
          ) : (
            <div className="space-y-4">
              {conversation.map((msg, index) => (
                <div
                  key={msg.id}
                  className={`p-4 rounded-lg ${
                    msg.id === emailSelectionne.id
                      ? "bg-blue-50 border border-blue-200"
                      : "bg-gray-50 border border-gray-200"
                  }`}
                >
                  {index > 0 && (
                    <div className="text-xs text-gray-400 mb-2 flex items-center gap-2">
                      <div className="flex-1 border-t border-gray-200"></div>
                      <span>
                        {new Date(msg.date_envoi).toLocaleString("fr-FR", {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      <div className="flex-1 border-t border-gray-200"></div>
                    </div>
                  )}
                  <div className="flex items-start gap-3">
                    <div className={`flex-shrink-0 w-8 h-8 rounded-full ${getAvatarColor(msg.expediteur)} flex items-center justify-center text-white text-xs font-medium`}>
                      {getInitials(msg.expediteur)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-medium text-gray-900 text-sm">{msg.expediteur}</p>
                        {msg.id === emailSelectionne.id && (
                          <span className="text-xs text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">
                            Dernier message
                          </span>
                        )}
                      </div>
                      <div className="whitespace-pre-wrap text-gray-700 text-sm leading-relaxed">
                        {msg.corps}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Zone de réponse rapide - comme Gmail */}
        <div className="border-t border-gray-200 p-4 bg-gray-50">
          <div className="flex items-center gap-2">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center text-white text-xs font-medium">
              M
            </div>
            <input
              type="text"
              placeholder="Répondre à cet email..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              onFocus={() => {
                navigate("/nouveau", {
                  state: {
                    replyTo: emailSelectionne.expediteur,
                    subject: `Re: ${emailSelectionne.sujet || ""}`,
                    parentId: emailSelectionne.id,
                  },
                });
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  // Rendu de la liste des emails
  return (
    <div className="h-full flex flex-col">
      {/* En-tête Gmail */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-medium text-gray-800 flex items-center gap-2">
            <Icone size={24} className="text-gray-600" />
            {label}
          </h1>
          <span className="text-sm text-gray-500 bg-gray-200 px-3 py-0.5 rounded-full">
            {emails.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Rechercher dans les messages"
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-full text-sm w-80 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
            />
          </div>
          <button 
            onClick={charger} 
            className="p-2 text-gray-500 hover:text-blue-600 rounded-full hover:bg-gray-200 transition-colors"
            title="Rafraîchir"
          >
            <RefreshCw size={20} className={chargement ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* Message d'erreur */}
      {erreur && (
        <div className="m-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-600 text-sm">
          <AlertCircle size={18} />
          {erreur}
        </div>
      )}

      {/* Barre d'outils Gmail */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200 bg-white">
        <div className="flex items-center gap-1">
          <button
            onClick={toggleSelectAll}
            className="p-1.5 hover:bg-gray-100 rounded-md transition-colors"
          >
            {selectAll ? (
              <CheckSquare size={20} className="text-gray-700" />
            ) : (
              <Square size={20} className="text-gray-400" />
            )}
          </button>
          <button 
            onClick={charger}
            className="p-1.5 hover:bg-gray-100 rounded-md transition-colors text-gray-600"
          >
            <RefreshCw size={18} className={chargement ? "animate-spin" : ""} />
          </button>
          {selectedEmails.size > 0 && (
            <span className="ml-2 text-sm text-gray-600">
              {selectedEmails.size} sélectionné{selectedEmails.size > 1 ? "s" : ""}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button className="p-1.5 hover:bg-gray-100 rounded-md transition-colors text-gray-600">
            <ChevronLeft size={18} />
          </button>
          <span className="text-sm text-gray-600">1-{emails.length}</span>
          <button className="p-1.5 hover:bg-gray-100 rounded-md transition-colors text-gray-600">
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Liste des emails - Style Gmail */}
      <div className="flex-1 bg-white overflow-y-auto">
        {chargement ? (
          <div className="flex items-center justify-center h-64">
            <div className="flex flex-col items-center gap-3">
              <RefreshCw size={32} className="animate-spin text-blue-500" />
              <span className="text-gray-400">Chargement des messages...</span>
            </div>
          </div>
        ) : emails.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-400">
            <Inbox size={48} className="mb-3 text-gray-300" />
            <p className="text-lg font-medium">Aucun email dans ce dossier</p>
            <p className="text-sm">Les messages que vous recevrez apparaîtront ici</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {emails.map((email) => {
              const isSelected = selectedEmails.has(email.id);
              const expediteur = typeEmail === "recu" ? email.expediteur : email.destinataire || "Destinataire inconnu";
              const isRead = email.lu || false;

              return (
                <div
                  key={email.id}
                  onClick={() => handleClicEmail(email)}
                  className={`flex items-center gap-3 px-4 py-2.5 hover:shadow-sm hover:bg-gray-50 cursor-pointer transition-all ${
                    isSelected ? "bg-blue-50" : ""
                  } ${!isRead ? "bg-gray-50" : ""}`}
                >
                  {/* Case à cocher */}
                  <div onClick={(e) => toggleSelectEmail(email.id, e)} className="flex-shrink-0">
                    {isSelected ? (
                      <CheckSquare size={18} className="text-blue-600" />
                    ) : (
                      <Square size={18} className="text-gray-400 hover:text-gray-600" />
                    )}
                  </div>

                  {/* Avatar */}
                  <div className={`flex-shrink-0 w-8 h-8 rounded-full ${getAvatarColor(expediteur)} flex items-center justify-center text-white text-xs font-medium`}>
                    {getInitials(expediteur)}
                  </div>

                  {/* Contenu de l'email */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`font-medium ${!isRead ? "text-gray-900" : "text-gray-700"}`}>
                        {expediteur}
                      </span>
                      {email.pieceJointe && (
                        <Paperclip size={14} className="text-gray-400 flex-shrink-0" />
                      )}
                      {!isRead && (
                        <span className="w-2 h-2 rounded-full bg-blue-600 flex-shrink-0"></span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className={`truncate ${!isRead ? "font-medium text-gray-900" : "text-gray-600"}`}>
                        {email.sujet || <span className="text-gray-400 italic">(sans sujet)</span>}
                      </span>
                      <span className="text-gray-400 flex-shrink-0">-</span>
                      <span className="text-gray-500 truncate flex-1">
                        {truncateText(email.corps, 60)}
                      </span>
                    </div>
                  </div>

                  {/* Date et actions */}
                  <div className="flex-shrink-0 flex items-center gap-2">
                    <span className="text-xs text-gray-400 whitespace-nowrap">
                      {new Date(email.date_envoi).toLocaleDateString("fr-FR", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>

                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 hover:opacity-100 transition-opacity">
                      {typeEmail === "corbeille" && (
                        <button
                          onClick={(e) => handleRestaurer(e, email)}
                          className="p-1 text-gray-400 hover:text-blue-600 rounded hover:bg-gray-100"
                          title="Restaurer"
                        >
                          <RotateCcw size={16} />
                        </button>
                      )}
                      <button
                        onClick={(e) => handleSupprimer(e, email)}
                        className="p-1 text-gray-400 hover:text-red-600 rounded hover:bg-gray-100"
                        title={typeEmail === "corbeille" ? "Supprimer définitivement" : "Supprimer"}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}