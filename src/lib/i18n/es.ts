// Copyright (c) 2026. Licensed under AGPLv3.
//
// Spanish (Spain). The key is the English text exactly as the code has it.
// Keep every {value} and <tag>; i18n.test.ts checks that, and that none is missing.
// Style: "tú", present perfect for what just happened, «» for quotes.

export const es: Record<string, string> = {
  "Are you sure you want to reset all app data? This will wipe your local database and settings, but any notes synced to the cloud will remain there.":
    "¿Seguro que quieres restablecer todos los datos de la app? Se borrarán la base de datos y los ajustes de este dispositivo, pero las notas sincronizadas con la nube seguirán allí.",
  "Loading...": "Cargando...",
  "Database Error": "Error de la base de datos",
  "The app failed to initialize its local database.": "La app no ha podido abrir su base de datos local.",
  "Don't worry, your notes are likely still safely stored on your device.":
    "No te preocupes, lo más probable es que tus notas sigan a salvo en tu dispositivo.",
  "Retry": "Reintentar",
  "Reset app data": "Restablecer los datos de la app",
  "Close": "Cerrar",
  "Privacy Policy": "Política de privacidad (en inglés)",
  "Terms of Use": "Condiciones de uso (en inglés)",
  "New note": "Nueva nota",
  "Text": "Texto",
  "List": "Lista",
  "Connected": "Conectado",
  "Connecting…": "Conectando…",
  "Not connected": "Sin conexión",
  "Standing by": "En espera",
  "Pairing failed": "Error de emparejamiento",
  "A program on this computer couldn't prove it has this pairing token, so Open Keep stopped talking to it and sent it nothing. Re-paste the token into your AI tool, restart the tool, then retry.":
    "Un programa de este ordenador no ha podido demostrar que tiene este token de emparejamiento, así que Open Keep ha dejado de comunicarse con él y no le ha enviado nada. Vuelve a pegar el token en tu herramienta de IA, reiníciala y reinténtalo.",
  "The Open Keep MCP server in your AI tool is a different version from this app. Update the Open Keep extension/server, then retry.":
    "El servidor MCP de Open Keep de tu herramienta de IA tiene una versión distinta a la de esta app. Actualiza la extensión o el servidor de Open Keep y reinténtalo.",
  "{count}s ago": "hace {count} s",
  "{count}m ago": "hace {count} min",
  "{count}h ago": "hace {count} h",
  "Connected · {connectedCount} AI tools": "Conectado · {connectedCount} herramientas de IA",
  "Back": "Atrás",
  "AI Assistant Access": "Acceso del asistente de IA",
  "Let a paired AI tool (via the Open Keep MCP server, running on this computer) search, read, and manage your notes while Open Keep is open. Off by default.":
    "Permite que una herramienta de IA emparejada (mediante el servidor MCP de Open Keep, que se ejecuta en este ordenador) busque, lea y gestione tus notas mientras Open Keep está abierto. Desactivado de forma predeterminada.",
  "Let a paired AI tool (via the Open Keep MCP server, running on this computer) search, read, and manage your notes while this tab is open. Off by default.":
    "Permite que una herramienta de IA emparejada (mediante el servidor MCP de Open Keep, que se ejecuta en este ordenador) busque, lea y gestione tus notas mientras esta pestaña está abierta. Desactivado de forma predeterminada.",
  "Use this window": "Usar esta ventana",
  "Another Open Keep window with this pairing token is connected to your AI tool, so the AI is working with that window's notes. This one takes over if that one closes.":
    "Otra ventana de Open Keep con este token de emparejamiento está conectada a tu herramienta de IA, así que la IA trabaja con las notas de esa ventana. Si se cierra, esta ocupará su lugar.",
  "Your pairing token": "Tu token de emparejamiento",
  "Only needed for the separate Open Keep extension, for example to use app.openkeep.net in a browser. Tools connected above don't need it. Treat it like a password.":
    "Solo hace falta para la extensión independiente de Open Keep, por ejemplo, para usar app.openkeep.net en un navegador. Las herramientas conectadas arriba no lo necesitan. Trátalo como una contraseña.",
  "Copy this and paste it into the Open Keep extension when you install it in your AI tool. Treat it like a password.":
    "Cópialo y pégalo en la extensión de Open Keep cuando la instales en tu herramienta de IA. Trátalo como una contraseña.",
  "Hide token": "Ocultar token",
  "Show token": "Mostrar token",
  "Copy token": "Copiar token",
  "Generate a new token": "Generar un token nuevo",
  "Get the extension and setup guide": "Obtener la extensión y la guía de configuración",
  "Let AI read notes": "Permitir que la IA lea notas",
  "Search and view your notes.": "Buscar y ver tus notas.",
  "Let AI create, edit & delete notes": "Permitir que la IA cree, edite y elimine notas",
  "Deletes are recoverable from the bin for 30 days, same as deleting by hand. Every change gets a one-click Undo below.":
    "Las notas eliminadas se pueden recuperar de la papelera durante 30 días, igual que si las eliminas tú. Cada cambio se puede deshacer abajo con un clic.",
  "AI Activity": "Actividad de la IA",
  "No AI activity yet this session.": "Aún no hay actividad de la IA en esta sesión.",
  "Undo": "Deshacer",
  "Disconnect AI access": "Desconectar el acceso de la IA",
  "Turns both switches off and retires this token, so the Open Keep extension stops working until you paste in the new one. Tools connected above pick up the new token by themselves when you switch access back on.":
    "Desactiva los dos interruptores y retira este token, así que la extensión de Open Keep dejará de funcionar hasta que pegues el nuevo. Las herramientas conectadas arriba usarán el nuevo token automáticamente cuando vuelvas a activar el acceso.",
  "Turns both switches off and retires this token, so anything paired with it stops working. A new token is issued for next time.":
    "Desactiva los dos interruptores y retira este token, así que todo lo que esté emparejado con él dejará de funcionar. Se genera un token nuevo para la próxima vez.",
  "Run in a terminal": "Ejecutar en un terminal",
  "Codex or ChatGPT desktop": "Codex o ChatGPT para escritorio",
  "Any other MCP app": "Cualquier otra app MCP",
  "Add to its MCP servers list": "Añadir a su lista de servidores MCP",
  "Added to Claude Desktop. Quit and reopen Claude Desktop to use it.":
    "Añadido a Claude Desktop. Cierra Claude Desktop y vuelve a abrirlo para usarlo.",
  "Open Keep is already in Claude Desktop. If it doesn't show up, quit and reopen Claude Desktop.":
    "Open Keep ya está en Claude Desktop. Si no aparece, cierra Claude Desktop y vuelve a abrirlo.",
  "Couldn't add Open Keep to Claude Desktop.": "No se ha podido añadir Open Keep a Claude Desktop.",
  "Couldn't copy to the clipboard.": "No se ha podido copiar al portapapeles.",
  "Connect an AI tool": "Conectar una herramienta de IA",
  "The AI tool starts Open Keep's own MCP server, so there's nothing else to install and no token to paste.":
    "La herramienta de IA inicia el servidor MCP propio de Open Keep, así que no hay que instalar nada más ni pegar ningún token.",
  "Add to Claude Desktop": "Añadir a Claude Desktop",
  "If you installed the Open Keep extension in Claude Desktop before, remove it in Claude Desktop's Settings > Extensions, or Open Keep will appear twice.":
    "Si ya habías instalado la extensión de Open Keep en Claude Desktop, quítala en Ajustes > Extensiones de Claude Desktop o Open Keep aparecerá dos veces.",
  "Copy setup for {label}": "Copiar la configuración para {label}",
  "Copy config": "Copiar configuración",
  "Copy command": "Copiar comando",
  "Something went wrong": "Algo ha ido mal",
  "Open Keep hit an unexpected error. Your notes are safe. Reload to carry on.":
    "Open Keep ha tenido un error inesperado. Tus notas están a salvo. Recarga para continuar.",
  "Reload": "Recargar",
  "App Lock PIN set successfully!": "PIN de bloqueo de la app establecido",
  "Too many attempts. Try again in {time}.": "Demasiados intentos. Vuelve a intentarlo dentro de {time}.",
  "Current PIN is incorrect": "El PIN actual no es correcto",
  "App Lock PIN changed successfully!": "PIN de bloqueo de la app cambiado",
  "Please set a PIN first": "Establece antes un PIN",
  "Enable biometric authentication": "Activar la autenticación biométrica",
  "Confirm your identity": "Confirma tu identidad",
  "Biometrics enabled": "Biometría activada",
  "Failed to enable biometrics": "No se ha podido activar la biometría",
  "Biometrics disabled": "Biometría desactivada",
  "Incorrect PIN": "PIN incorrecto",
  "Launch lock enabled": "Bloqueo al abrir activado",
  "Launch lock disabled": "Bloqueo al abrir desactivado",
  "Set App Lock PIN": "Establecer PIN de bloqueo",
  "Choose a 4-6 digit PIN to lock the app on launch. It can't be recovered: if you forget it, resetting the app deletes the notes on this device.":
    "Elige un PIN de 4 a 6 dígitos para bloquear la app al abrirla. No se puede recuperar: si lo olvidas, al restablecer la app se eliminarán las notas de este dispositivo.",
  "Enter PIN": "Introduce el PIN",
  "4-6 digits": "4-6 dígitos",
  "Confirm PIN": "Confirma el PIN",
  "Retype PIN": "Repite el PIN",
  "Set PIN": "Establecer PIN",
  "Confirm Your PIN": "Confirma tu PIN",
  "Enter your encryption PIN to turn on biometric unlock. It is kept in your device's secure storage so biometrics can unlock your notes.":
    "Introduce tu PIN de cifrado para activar el desbloqueo biométrico. Se guarda en el almacenamiento seguro del dispositivo para que la biometría pueda desbloquear tus notas.",
  "Encryption PIN": "PIN de cifrado",
  "Continue": "Continuar",
  "Change App Lock PIN": "Cambiar PIN de bloqueo",
  "Current PIN": "PIN actual",
  "Enter current PIN": "Introduce el PIN actual",
  "New PIN": "PIN nuevo",
  "Confirm New PIN": "Confirma el PIN nuevo",
  "Retype new PIN": "Repite el PIN nuevo",
  "Change PIN": "Cambiar PIN",
  "App Lock & Biometrics": "Bloqueo de la app y biometría",
  "Require PIN on Launch": "Pedir PIN al abrir",
  "Always on in the browser while encryption is enabled":
    "Siempre activo en el navegador mientras el cifrado esté activado",
  "Lock the app when it's opened, and when you come back after {seconds} seconds away. Also hides notes in recent apps and blocks screenshots.":
    "Bloquea la app al abrirla y cuando vuelves después de más de {seconds} segundos fuera. También oculta las notas en las apps recientes e impide hacer capturas de pantalla.",
  "Lock the app when it's opened, and when you come back after {seconds} seconds away.":
    "Bloquea la app al abrirla y cuando vuelves después de más de {seconds} segundos fuera.",
  "Lock the app every time it is opened": "Bloquea la app cada vez que se abre",
  "Biometric Unlock": "Desbloqueo biométrico",
  "Use Windows Hello to unlock": "Usa Windows Hello para desbloquear",
  "Use FaceID or TouchID to unlock": "Usa la huella o la cara para desbloquear",
  "Please enter your current PIN": "Introduce tu PIN actual",
  "Encryption PIN changed successfully": "PIN de cifrado cambiado",
  "Failed to change PIN. Please try again.": "No se ha podido cambiar el PIN. Vuelve a intentarlo.",
  "App reset successfully": "App restablecida",
  "Failed to reset app": "No se ha podido restablecer la app",
  "Change Encryption PIN": "Cambiar PIN de cifrado",
  "Forgot PIN?": "¿Has olvidado el PIN?",
  "Changing...": "Cambiando...",
  "Failed to load changelog.": "No se han podido cargar las novedades.",
  "What's New": "Novedades",
  "You're on the latest version.": "Tienes la última versión.",
  "Couldn't check for updates. Are you online?":
    "No se han podido buscar actualizaciones. ¿Tienes conexión a internet?",
  "The update is downloading.": "La actualización se está descargando.",
  "Version {version} is available.": "La versión {version} está disponible.",
  "Restart to update": "Reiniciar para actualizar",
  "Checking…": "Buscando…",
  "Check for updates": "Buscar actualizaciones",
  "Make item": "Convertir en elemento",
  "List item": "Elemento de la lista",
  "Maximum {max} items per checklist": "Máximo {max} elementos por lista",
  "Maximum {max} characters per item": "Máximo {max} caracteres por elemento",
  "{count} checked item": "{count} elemento marcado",
  "{count} checked items": "{count} elementos marcados",
  "Resize sidebar": "Cambiar el ancho de la barra lateral",
  "Windows Settings controls this. Change it in Settings → Apps → Startup.":
    "Esto se controla desde Windows. Cámbialo en Configuración → Aplicaciones → Inicio.",
  "Startup": "Inicio",
  "Launch at Startup": "Abrir al iniciar Windows",
  "Set in Windows Settings → Apps → Startup":
    "Se configura en Windows: Configuración → Aplicaciones → Inicio",
  "Start Minimised": "Iniciar minimizado",
  "Start in the system tray, without opening the window":
    "Iniciar en la bandeja del sistema, sin abrir la ventana",
  "Encryption disabled successfully": "Cifrado desactivado",
  "Failed to disable encryption. Please try again.":
    "No se ha podido desactivar el cifrado. Vuelve a intentarlo.",
  "Disable Encryption": "Desactivar cifrado",
  "Your notes stay encrypted on this device, but with a key anyone with a copy of the app could derive. Anything you sync to the cloud will be uploaded unencrypted.":
    "Tus notas seguirán cifradas en este dispositivo, pero con una clave que podría obtener cualquiera que tenga una copia de la app. Lo que sincronices con la nube se subirá sin cifrar.",
  "Images stored in this browser will no longer be encrypted, and anything you sync to the cloud will be uploaded unencrypted.":
    "Las imágenes guardadas en este navegador dejarán de estar cifradas y lo que sincronices con la nube se subirá sin cifrar.",
  "App Lock and biometric unlock stay on, using your current PIN.":
    "El bloqueo de la app y el desbloqueo biométrico siguen activos con tu PIN actual.",
  "App Lock stays on, using your current PIN.": "El bloqueo de la app sigue activo con tu PIN actual.",
  "Enter current PIN to confirm": "Introduce el PIN actual para confirmar",
  "Disabling...": "Desactivando...",
  "Edit Labels": "Editar etiquetas",
  "Create new label": "Crear etiqueta nueva",
  "Encryption enabled successfully": "Cifrado activado",
  "Failed to enable encryption. Please try again.":
    "No se ha podido activar el cifrado. Vuelve a intentarlo.",
  "Encryption Enabled": "Cifrado activado",
  "Enable Encryption": "Activar cifrado",
  "Your notes on this device and in the cloud are now encrypted.":
    "Tus notas de este dispositivo y de la nube ya están cifradas.",
  "Your cloud notes and images are now encrypted. Notes stored in this browser are not encrypted.":
    "Tus notas e imágenes de la nube ya están cifradas. Las notas guardadas en este navegador no están cifradas.",
  "Please write this PIN down and keep it safe. It is your only recovery key if you are logged out or reinstall the app.":
    "Apunta este PIN y guárdalo en un lugar seguro. Es tu única clave de recuperación si se cierra la sesión o reinstalas la app.",
  "I have saved my PIN": "He guardado mi PIN",
  "Choose a 4-6 digit PIN to encrypt your notes on this device and in the cloud.":
    "Elige un PIN de 4 a 6 dígitos para cifrar tus notas en este dispositivo y en la nube.",
  "Choose a 4-6 digit PIN to encrypt your cloud notes and images. Notes stored in this browser stay unencrypted.":
    "Elige un PIN de 4 a 6 dígitos para cifrar tus notas e imágenes de la nube. Las notas guardadas en este navegador seguirán sin cifrar.",
  "Warning: If you lose this PIN, your cloud notes cannot be recovered.":
    "Aviso: si pierdes este PIN, no podrás recuperar tus notas de la nube.",
  "Enabling...": "Activando...",
  "Thank you!": "¡Gracias!",
  "Would you recommend Open Keep?": "¿Recomendarías Open Keep?",
  "Thank you for your feedback!": "¡Gracias por tu opinión!",
  "Would you mind leaving us a review on the App Store? It really helps!":
    "¿Te importaría dejarnos una reseña en App Store? ¡Nos ayuda mucho!",
  "Would you mind leaving us a review on Google Play? It really helps!":
    "¿Te importaría dejarnos una reseña en Google Play? ¡Nos ayuda mucho!",
  "Leave a Review": "Dejar una reseña",
  "Maybe Later": "Quizá más tarde",
  "Yes": "Sí",
  "No": "No",
  "What do you like about it? (Optional)": "¿Qué es lo que te gusta? (Opcional)",
  "What could we improve? (Optional)": "¿Qué podríamos mejorar? (Opcional)",
  "Leave your comments here...": "Escribe aquí tus comentarios...",
  "Submit Feedback": "Enviar opinión",
  "Checklist": "Lista de tareas",
  "None": "Ninguna",
  "Default": "Predeterminado",
  "Note Information": "Información de la nota",
  "Created": "Creada",
  "Last Modified": "Última modificación",
  "Type": "Tipo",
  "Labels": "Etiquetas",
  "Colour": "Color",
  "Words / Characters": "Palabras / Caracteres",
  "{count} word": "{count} palabra",
  "{count} words": "{count} palabras",
  "{count} character": "{count} carácter",
  "{count} characters": "{count} caracteres",
  "Images": "Imágenes",
  "Note ID": "ID de la nota",
  "Google Keep Migration Guide": "Guía para pasar de Google Keep",
  "Step 1: Export your notes from Google Keep": "Paso 1: exporta tus notas de Google Keep",
  "Go to <link>Google Takeout</link>.": "Ve a <link>Google Takeout</link>.",
  "Click <strong>Deselect all</strong> at the top of the list so you don't export unnecessary data.":
    "Haz clic en <strong>Desmarcar todo</strong>, en la parte superior de la lista, para no exportar datos que no necesitas.",
  "Scroll down until you find <strong>Keep</strong> and check the box next to it.":
    "Baja hasta encontrar <strong>Keep</strong> y marca su casilla.",
  "Scroll to the bottom of the page and click <strong>Next step</strong>.":
    "Baja hasta el final de la página y haz clic en <strong>Siguiente paso</strong>.",
  "Choose your preferred file type (<strong>.zip is recommended</strong>), frequency (Export once), and destination (e.g., Send download link via email).":
    "Elige el tipo de archivo (<strong>se recomienda .zip</strong>), la frecuencia (archivo único) y el destino (por ejemplo, recibir el enlace de descarga por correo).",
  "Click <strong>Create export</strong>.": "Haz clic en <strong>Crear exportación</strong>.",
  "Once Google has prepared your export, download the .zip file to your device.":
    "Cuando Google tenga lista la exportación, descarga el archivo .zip en tu dispositivo.",
  "Step 2: Import your notes into Open Keep": "Paso 2: importa tus notas en Open Keep",
  "Open the Open Keep app.": "Abre la app Open Keep.",
  "Open the <strong>Settings</strong> menu.": "Abre el menú <strong>Ajustes</strong>.",
  "Scroll down to the <strong>Data Management</strong> section.":
    "Baja hasta la sección <strong>Gestión de datos</strong>.",
  "Click on <strong>Import Notes</strong>.": "Pulsa <strong>Importar notas</strong>.",
  "Select the .zip file you downloaded from Google Takeout (the app can read .zip, .json, and .md files directly).":
    "Selecciona el archivo .zip que has descargado de Google Takeout (la app puede leer directamente archivos .zip, .json y .md).",
  "The app will process the archive and automatically import your Google Keep notes (along with any labels they have)!":
    "La app procesará el archivo e importará automáticamente tus notas de Google Keep, junto con sus etiquetas.",
  "Take a note...": "Escribe una nota...",
  "Maximum {max} images per note": "Máximo {max} imágenes por nota",
  "Failed to add image": "No se ha podido añadir la imagen",
  "New list": "Nueva lista",
  "Attachment": "Archivo adjunto",
  "Remove image": "Quitar imagen",
  "Title": "Título",
  "Unpin note": "Desfijar nota",
  "Pin note": "Fijar nota",
  "Remind me": "Recordármelo",
  "Unarchive": "Desarchivar",
  "Archive": "Archivar",
  "Remove reminder": "Quitar recordatorio",
  "Remove label": "Quitar etiqueta",
  "Add image": "Añadir imagen",
  "Colour options": "Opciones de color",
  "Hide checkboxes": "Ocultar casillas",
  "Show checkboxes": "Mostrar casillas",
  "Formatting": "Formato",
  "Bold": "Negrita",
  "Italic": "Cursiva",
  "Underline": "Subrayado",
  "The installed app keeps its own copy of your notes: turn on sync to bring them across.":
    "La app instalada guarda su propia copia de tus notas: activa la sincronización para llevarlas a ella.",
  "Open Keep gets its own window and icon, and opens even when you're offline.":
    "Open Keep tendrá su propia ventana y su icono, y se abrirá aunque no tengas conexión.",
  "Install": "Instalar",
  "The Windows app keeps your notes in an encrypted file on your PC, and can connect to AI tools.":
    "La app para Windows guarda tus notas en un archivo cifrado en tu PC y puede conectarse a herramientas de IA.",
  "Or <install>install the web app</install> from this browser instead.":
    "O <install>instala la app web</install> desde este navegador.",
  "Get the Windows App": "Obtener la app para Windows",
  "In Safari's menu bar, choose <strong>File → Add to Dock</strong>. Open Keep gets its own window and icon, and opens even when you're offline.":
    "En la barra de menús de Safari, elige <strong>Archivo → Añadir al Dock</strong>. Open Keep tendrá su propia ventana y su icono, y se abrirá aunque no tengas conexión.",
  "Click the install icon at the right of the address bar. If there isn't one, Open Keep may already be installed: look for it in your apps.":
    "Haz clic en el icono de instalación, a la derecha de la barra de direcciones. Si no aparece, puede que Open Keep ya esté instalado: búscalo entre tus aplicaciones.",
  "Firefox can't install web apps. Open this page in Chrome or Edge to install Open Keep, or keep using it here in Firefox.":
    "Firefox no puede instalar apps web. Abre esta página en Chrome o Edge para instalar Open Keep, o sigue usándolo aquí, en Firefox.",
  "On phones and tablets, get Open Keep from {storeName}.":
    "En móviles y tabletas, consigue Open Keep en {storeName}.",
  "Open {storeName}": "Abrir {storeName}",
  "Install Open Keep": "Instalar Open Keep",
  "Not now": "Ahora no",
  "Got it": "Entendido",
  "App": "App",
  "or install the web app": "o instalar la app web",
  "Install Open Keep as an App": "Instalar Open Keep como app",
  "To install Open Keep as an app, choose <strong>File → Add to Dock</strong> in Safari's menu bar.":
    "Para instalar Open Keep como app, elige <strong>Archivo → Añadir al Dock</strong> en la barra de menús de Safari.",
  "The app keeps its own copy of your notes: turn on sync to bring them across.":
    "La app guarda su propia copia de tus notas: activa la sincronización para llevarlas a ella.",
  "Folder address": "Dirección de la carpeta",
  "Open the folder in kDrive in your browser and copy the address. A shared link won't work, as kDrive doesn't let apps save through one. Open Keep keeps its two files in this folder.":
    "Abre la carpeta de kDrive en tu navegador y copia la dirección. Un enlace compartido no sirve, porque kDrive no permite que las apps guarden a través de él. Open Keep guarda sus dos archivos en esta carpeta.",
  "API token": "Token de API",
  "Create one in your <link>Infomaniak account</link> with only the \"drive\" permission. It gives access to your whole kDrive, not just this folder, and it's stored on this device.":
    "Crea uno en tu <link>cuenta de Infomaniak</link> solo con el permiso «drive». Da acceso a todo tu kDrive, no solo a esta carpeta, y se guarda en este dispositivo.",
  "Connect": "Conectar",
  "Cancel": "Cancelar",
  "Language": "Idioma",
  "System": "Sistema",
  "App updated": "App actualizada",
  "Dismiss": "Descartar",
  "Open Keep was just updated to {version}. Would you like to see the release notes?":
    "Open Keep se acaba de actualizar a la versión {version}. ¿Quieres ver las novedades?",
  "Enjoying Open Keep?": "¿Te gusta Open Keep?",
  "Maybe later": "Quizá más tarde",
  "Support": "Apoyar",
  "Donate": "Donar",
  "Open Keep is free and open source. Becoming a Supporter helps keep it that way.":
    "Open Keep es gratuito y de código abierto. Hacerte Supporter ayuda a que siga siéndolo.",
  "Open Keep is free and open source. A donation helps keep it that way.":
    "Open Keep es gratuito y de código abierto. Una donación ayuda a que siga siéndolo.",
  "Unlock App": "Desbloquear la app",
  "Biometric unlock failed to initialize database.":
    "El desbloqueo biométrico no ha podido abrir la base de datos.",
  "Biometric unlock failed: PIN mismatch. Please enter manually.":
    "El desbloqueo biométrico ha fallado: el PIN no coincide. Introdúcelo a mano.",
  "Biometrics ready, but PIN not found. Please enter manually.":
    "La biometría funciona, pero no se ha encontrado el PIN. Introdúcelo a mano.",
  "Biometric verification succeeded, but failed to retrieve PIN.":
    "La verificación biométrica ha funcionado, pero no se ha podido recuperar el PIN.",
  "{count} attempt left.": "Queda {count} intento.",
  "{count} attempts left.": "Quedan {count} intentos.",
  "Incorrect passcode": "Código incorrecto",
  "App Icon": "Icono de la app",
  "App Locked": "App bloqueada",
  "Enter your 4-6 digit PIN to unlock": "Introduce tu PIN de 4 a 6 dígitos para desbloquear",
  "Unlocking...": "Desbloqueando...",
  "Locked — {time}": "Bloqueada — {time}",
  "Unlock": "Desbloquear",
  "Unlock with biometrics": "Desbloquear con biometría",
  "Empty note": "Nota vacía",
  "Unpin": "Desfijar",
  "Pin": "Fijar",
  "{count} completed item": "{count} completado",
  "{count} completed items": "{count} completados",
  "Restore": "Restaurar",
  "Delete Forever": "Eliminar para siempre",
  "Delete": "Eliminar",
  "Note colour": "Color de la nota",
  "Untitled": "Sin título",
  "Export Note": "Exportar nota",
  "Exporting note": "Exportando nota",
  "Note exported": "Nota exportada",
  "Failed to export note": "No se ha podido exportar la nota",
  "Nothing to copy": "No hay nada que copiar",
  "Copied to clipboard": "Copiado al portapapeles",
  "Couldn't copy the note": "No se ha podido copiar la nota",
  "Nothing to share": "No hay nada que compartir",
  "Share note": "Compartir nota",
  "Couldn't share the note": "No se ha podido compartir la nota",
  "Note archived": "Nota archivada",
  "Note unarchived": "Nota desarchivada",
  "Edit Note": "Editar nota",
  "Note editor modal": "Ventana del editor de notas",
  "Edit reminder": "Editar recordatorio",
  "Set reminder": "Añadir recordatorio",
  "Image unavailable": "Imagen no disponible",
  "Add Photo": "Añadir foto",
  "Hide Checkboxes": "Ocultar casillas",
  "Show Checkboxes": "Mostrar casillas",
  "Note Info": "Información de la nota",
  "Copy, share or save": "Copiar, compartir o guardar",
  "Copy as text": "Copiar como texto",
  "Share as text": "Compartir como texto",
  "Save to device": "Guardar en el dispositivo",
  "Notifications are blocked. Go to Settings → Apps → Open Keep → Notifications to enable reminders.":
    "Las notificaciones están bloqueadas. Ve a Ajustes → Aplicaciones → Open Keep → Notificaciones para activar los recordatorios.",
  "Reminder not set — notification permission is required.":
    "No se ha creado el recordatorio: hace falta el permiso de notificaciones.",
  "Label note": "Etiquetar nota",
  "Enter label name": "Nombre de la etiqueta",
  "No labels yet.": "Aún no hay etiquetas.",
  "Create \"{label}\"": "Crear «{label}»",
  "Repeat": "Repetir",
  "Does not repeat": "No se repite",
  "Daily": "Cada día",
  "Weekly": "Cada semana",
  "Monthly": "Cada mes",
  "Yearly": "Cada año",
  "Custom...": "Personalizado...",
  "Repeat every": "Repetir cada",
  "day": "día",
  "days": "días",
  "week": "semana",
  "weeks": "semanas",
  "month": "mes",
  "months": "meses",
  "year": "año",
  "years": "años",
  "DELETE": "ELIMINAR",
  "Reset App & Delete All Data?": "¿Restablecer la app y eliminar todos los datos?",
  "Reset App Lock & Delete Notes?": "¿Quitar el bloqueo de la app y eliminar las notas?",
  "Your encryption PIN cannot be recovered. If you reset it, all encrypted notes will be permanently deleted from this device (and supported cloud providers).":
    "Tu PIN de cifrado no se puede recuperar. Si lo restableces, todas las notas cifradas se eliminarán definitivamente de este dispositivo (y de los servicios en la nube compatibles).",
  "Your App Lock PIN cannot be recovered. Resetting it permanently deletes the notes on this device and signs you out of cloud sync. Notes already in the cloud are kept: sign in again to get them back.":
    "Tu PIN de bloqueo no se puede recuperar. Al restablecerlo se eliminan definitivamente las notas de este dispositivo y se cierra la sesión de la sincronización en la nube. Las notas que ya están en la nube se conservan: vuelve a iniciar sesión para recuperarlas.",
  "Please type <strong>DELETE</strong> to confirm this action.":
    "Escribe <strong>ELIMINAR</strong> para confirmar esta acción.",
  "Resetting...": "Restableciendo...",
  "Reset & Delete All": "Restablecer y eliminar todo",
  "Reset & Delete Notes": "Restablecer y eliminar notas",
  // Only the number, as in Google Keep: the word doesn't fit beside the buttons on a phone.
  "{count} selected": "{count}",
  "Change labels": "Cambiar etiquetas",
  "Export": "Exportar",
  "More options": "Más opciones",
  "Too many files to import (limit {limit}).": "Demasiados archivos para importar (límite: {limit}).",
  "\"{name}\" is too large to import.": "«{name}» es demasiado grande para importarlo.",
  "Import is too large. Try importing it in smaller parts.":
    "La importación es demasiado grande. Prueba a importarla en partes más pequeñas.",
  "Skipped {count} unrecognised file.": "Se ha omitido {count} archivo no reconocido.",
  "Skipped {count} unrecognised files.": "Se han omitido {count} archivos no reconocidos.",
  "Imported {notes} notes from {source}. Created {tags} tags.":
    "Notas importadas de {source}: {notes}. Etiquetas creadas: {tags}.",
  "No valid notes found to import.": "No se han encontrado notas válidas para importar.",
  "Import Error: {message}": "Error al importar: {message}",
  "Failed to import notes": "No se han podido importar las notas",
  "No notes to export": "No hay notas que exportar",
  "Export All Notes": "Exportar todas las notas",
  "Exporting all notes": "Exportando todas las notas",
  "Export ready ({binnedCount} in the bin were not included)":
    "Exportación lista (sin incluir las notas de la papelera: {binnedCount})",
  "Export ready": "Exportación lista",
  "Zip archive": "Archivo zip",
  "All notes exported ({binnedCount} in the bin were not included)":
    "Todas las notas exportadas (sin incluir las de la papelera: {binnedCount})",
  "All notes exported successfully": "Todas las notas exportadas",
  "Failed to export notes": "No se han podido exportar las notas",
  "Email address copied to clipboard": "Dirección de correo copiada al portapapeles",
  "Settings": "Ajustes",
  "Theme": "Tema",
  "Toggle light theme": "Usar el tema claro",
  "Light": "Claro",
  "Toggle dark theme": "Usar el tema oscuro",
  "Dark": "Oscuro",
  "Toggle system theme": "Usar el tema del sistema",
  "Widget Theme": "Tema de los widgets",
  "App colors": "Colores de la app",
  "Widget colors": "Colores de los widgets",
  "Same as the app": "Los de la app",
  "Original": "Original",
  "Blue": "Azul",
  "Green": "Verde",
  "Purple": "Morado",
  "Pink": "Rosa",
  "Gray": "Gris",
  "Blue and orange": "Azul y naranja",
  "Green and gold": "Verde y dorado",
  "Purple and turquoise": "Morado y turquesa",
  "Pink and blue": "Rosa y azul",
  "Turquoise and coral": "Turquesa y coral",
  "Gray and red": "Gris y rojo",
  "Light widgets": "Widgets claros",
  "Dark widgets": "Widgets oscuros",
  "Widgets follow the phone's theme": "Los widgets siguen el tema del teléfono",
  "Security": "Seguridad",
  "Data Management": "Gestión de datos",
  "Google Keep Import Guide": "Guía para importar de Google Keep",
  "Import Notes": "Importar notas",
  "Sync": "Sincronizar",
  "Open Sync Options": "Opciones de sincronización",
  "AI": "IA",
  "Options": "Opciones",
  "Default Typing Area": "Empezar por",
  "Body": "Cuerpo",
  "About": "Acerca de",
  "Feedback, Suggestions, & Support": "Opiniones, sugerencias y ayuda",
  "Join the Reddit Community": "Unirse a la comunidad de Reddit",
  "Donate to Support the Project": "Donar para apoyar el proyecto",
  "Website": "Sitio web",
  "PIN Code": "Código PIN",
  "App Version": "Versión de la app",
  "User ID": "ID de usuario",
  "Notes": "Notas",
  "Edit labels": "Editar etiquetas",
  "Bin": "Papelera",
  "{price}/year": "{price}/año",
  "{price}/month": "{price}/mes",
  "Open Keep Supporter": "Open Keep Supporter",
  "From {price}": "Desde {price}",
  "/year": "/año",
  "Choose your own subscription price.": "Elige el precio de tu suscripción.",
  "Support independent, open source software": "Apoya el software independiente y de código abierto",
  "Every feature stays free for everyone": "Todas las funciones siguen siendo gratuitas para todos",
  "{trialDays}-day free trial for new subscribers":
    "{trialDays} días de prueba gratis para nuevos suscriptores",
  "Amount": "Importe",
  "Custom": "Personalizado",
  "{price} a year": "{price} al año",
  "Switch to {price}": "Cambiar a {price}",
  "Subscribe for {price}": "Suscribirse por {price}",
  "New subscribers get {trialDays} days free, then pay the price they chose.":
    "Los nuevos suscriptores tienen {trialDays} días gratis y después pagan el precio que hayan elegido.",
  "Renews automatically until you cancel in Google Play.":
    "Se renueva automáticamente hasta que canceles en Google Play.",
  "Your Supporter plan has changed. Thank you!": "Tu plan Supporter ha cambiado. ¡Gracias!",
  "Thank you for supporting Open Keep!": "¡Gracias por apoyar Open Keep!",
  "Payment pending. Google Play will finish it once the payment goes through.":
    "Pago pendiente. Google Play lo completará cuando se procese.",
  "Become a Supporter": "Hazte Supporter",
  "Support Open Keep": "Apoyar Open Keep",
  "Hi! My name is Jack. I am the independent developer behind Open Keep.":
    "¡Hola! Me llamo Jack y soy el desarrollador independiente de Open Keep.",
  "I spend hundreds of hours working on Open Keep, & I publish all of the code online for free. A Supporter subscription helps pay for its development, so that everything can stay free for everyone.":
    "Dedico cientos de horas a Open Keep y publico todo el código en internet, gratis. Una suscripción Supporter ayuda a pagar su desarrollo para que todo siga siendo gratuito para todos.",
  "Loading plans from Google Play…": "Cargando los planes de Google Play…",
  "Try again": "Volver a intentar",
  "You're a Supporter. Thank you!": "Ya eres Supporter. ¡Gracias!",
  "It's cancelled and ends at the end of the period you've paid for.":
    "Está cancelada y termina al final del periodo que has pagado.",
  "Manage in Google Play": "Gestionar en Google Play",
  "Change amount": "Cambiar importe",
  "Your payment is pending. Google Play will finish the subscription once it goes through.":
    "Tu pago está pendiente. Google Play completará la suscripción cuando se procese.",
  "Enter this device's encryption PIN": "Introduce el PIN de cifrado de este dispositivo",
  "Failed to turn off encryption. Please try again.":
    "No se ha podido desactivar el cifrado. Vuelve a intentarlo.",
  "Encryption turned off on this device": "Cifrado desactivado en este dispositivo",
  "Sync Options": "Opciones de sincronización",
  "Manage your cloud sync connections and settings.":
    "Gestiona tus conexiones y ajustes de sincronización en la nube.",
  "Cloud Sync": "Sincronización en la nube",
  "Sync your notes to a cloud provider to keep them backed up and accessible.":
    "Sincroniza tus notas con un servicio en la nube para tener una copia de seguridad y acceder a ellas desde otros dispositivos.",
  "Initiating Google Login...": "Iniciando sesión en Google...",
  "Sync with Google Drive": "Sincronizar con Google Drive",
  "Google Drive sync is available in the full build at <play>Google Play</play> or <github>GitHub</github>.":
    "La sincronización con Google Drive está disponible en la versión completa, en <play>Google Play</play> o <github>GitHub</github>.",
  "Sync with OneDrive": "Sincronizar con OneDrive",
  "Sync with Dropbox": "Sincronizar con Dropbox",
  "Sync with WebDAV (Nextcloud, etc.)": "Sincronizar con WebDAV (Nextcloud, etc.)",
  "Sync with Infomaniak kDrive": "Sincronizar con Infomaniak kDrive",
  "kDrive sync works in the Android, iOS and Windows apps. kDrive doesn't accept connections from a browser.":
    "La sincronización con kDrive funciona en las apps para Android, iOS y Windows. kDrive no acepta conexiones desde un navegador.",
  "Enter your PIN to sync": "Introduce tu PIN para sincronizar",
  "Your notes are encrypted, and the key stored in {service} has changed since this device last checked it. Enter this device's encryption PIN to keep syncing.":
    "Tus notas están cifradas y la clave guardada en {service} ha cambiado desde la última vez que este dispositivo la comprobó. Introduce el PIN de cifrado de este dispositivo para seguir sincronizando.",
  "Encryption was turned off on another device": "El cifrado se ha desactivado en otro dispositivo",
  "The copy in {service} is no longer protected by a PIN. Encryption applies to all your synced devices together, so choose one setting for all of them:":
    "La copia de {service} ya no está protegida con un PIN. El cifrado se aplica a la vez a todos tus dispositivos sincronizados, así que elige una opción para todos:",
  "Turn off here too:": "Desactivar también aquí:",
  "this device stops using a PIN, like the other one.":
    "este dispositivo deja de usar un PIN, como el otro.",
  "Turn back on for all devices:": "Volver a activar en todos los dispositivos:",
  "the cloud copy is protected with this device's PIN again. Your other devices will ask for it on their next sync.":
    "la copia de la nube vuelve a protegerse con el PIN de este dispositivo. Tus otros dispositivos lo pedirán en su próxima sincronización.",
  "This device's encryption PIN": "PIN de cifrado de este dispositivo",
  "Turn Off Encryption Here Too": "Desactivar también aquí",
  "Turn Encryption Back On for All Devices": "Volver a activar en todos los dispositivos",
  "Sync Conflict Detected": "Conflicto de sincronización",
  "Cloud data was found. Which version would you like to keep? Choosing <strong>Cloud</strong> will replace your local notes with the cloud backup. Choosing <strong>Local</strong> will overwrite the cloud with your device's notes.":
    "Se han encontrado datos en la nube. ¿Qué versión quieres conservar? Si eliges <strong>Nube</strong>, tus notas locales se sustituirán por la copia de la nube. Si eliges <strong>Local</strong>, la nube se sobrescribirá con las notas de tu dispositivo.",
  "Local notes: {count}": "Notas locales: {count}",
  "How would you like to resolve this?": "¿Cómo quieres resolverlo?",
  "🔐 Cloud notes are encrypted": "🔐 Las notas de la nube están cifradas",
  "Enter the encryption PIN from your other device to decrypt and restore your notes.":
    "Introduce el PIN de cifrado de tu otro dispositivo para descifrar y restaurar tus notas.",
  "These notes are protected by a PIN set on another device. Enter that PIN to keep syncing. This turns encryption on here too, with the same PIN. To keep this device without a PIN, disconnect sync here instead.":
    "Estas notas están protegidas con un PIN creado en otro dispositivo. Introdúcelo para seguir sincronizando. Así se activa también el cifrado aquí, con el mismo PIN. Si quieres que este dispositivo siga sin PIN, desconecta aquí la sincronización.",
  "Enter your PIN": "Introduce tu PIN",
  "Merge Both Together (Keep All Notes)": "Combinar ambas (conservar todas)",
  "Keep Cloud Data (Deletes Local Notes)": "Usar la nube (borra las notas locales)",
  "Keep Local Data (Overwrites Cloud)": "Usar las locales (sobrescribe la nube)",
  "Connected to {service}": "Conectado a {service}",
  "Last Synced": "Última sincronización",
  "Never": "Nunca",
  "Syncing...": "Sincronizando...",
  "Synced": "Sincronizado",
  "Sync Now": "Sincronizar ahora",
  "Disconnect": "Desconectar",
  "Search": "Buscar",
  "Recent": "Recientes",
  "Alphabetical": "Alfabético",
  "Session Expired": "Sesión caducada",
  "Redo": "Rehacer",
  "WebDAV address": "Dirección WebDAV",
  "In Nextcloud, it's under Files → Files settings (bottom left) → WebDAV.":
    "En Nextcloud está en Archivos → Ajustes de archivos (abajo a la izquierda) → WebDAV.",
  "Folder": "Carpeta",
  "Created if it doesn't exist. Open Keep keeps its two files in it.":
    "Si no existe, se crea. Open Keep guarda en ella sus dos archivos.",
  "Username": "Usuario",
  "App password": "Contraseña de aplicación",
  "Use an app password from your server's security settings rather than your main password. It's stored on this device.":
    "Usa una contraseña de aplicación creada en los ajustes de seguridad de tu servidor, no tu contraseña principal. Se guarda en este dispositivo.",
  "In a browser, your server has to allow Open Keep to connect. Browsers block a website from talking to another site's server unless that server allows it (CORS), and Nextcloud doesn't by default.":
    "En un navegador, tu servidor tiene que permitir que Open Keep se conecte. Los navegadores impiden que una web se comunique con el servidor de otra si ese servidor no lo permite (CORS), y Nextcloud no lo permite de forma predeterminada.",
  "On Nextcloud, an admin can install the <link>WebAppPassword</link> app and add <origin>{origin}</origin> to its allowed origins for WebDAV/CalDAV.":
    "En Nextcloud, un administrador puede instalar la app <link>WebAppPassword</link> y añadir <origin>{origin}</origin> a los orígenes permitidos para WebDAV/CalDAV.",
  "The Android, iOS and Windows apps don't have this limit.":
    "Las apps para Android, iOS y Windows no tienen esta limitación.",
  "Local Storage Only": "Solo almacenamiento local",
  "Notes are stored in this browser only. Connect cloud sync or export regularly.":
    "Las notas se guardan solo en este navegador. Conecta la sincronización en la nube o expórtalas con frecuencia.",
  "Connected to Dropbox!": "¡Conectado a Dropbox!",
  "Failed to start Dropbox login: {message}": "No se ha podido iniciar sesión en Dropbox: {message}",
  "Notes synced with Dropbox!": "¡Notas sincronizadas con Dropbox!",
  "Dropbox sync failed.": "Error al sincronizar con Dropbox.",
  "Dropbox didn't grant Open Keep access to its files. Disconnect Dropbox in Settings, then reconnect and allow access.":
    "Dropbox no ha dado a Open Keep acceso a sus archivos. Desconecta Dropbox en Ajustes, vuelve a conectarlo y permite el acceso.",
  "Dropbox session expired. Please reconnect.": "La sesión de Dropbox ha caducado. Vuelve a conectarte.",
  "Please connect to Dropbox first.": "Conéctate antes a Dropbox.",
  "Disconnected from Dropbox.": "Desconectado de Dropbox.",
  "Dropbox User": "Usuario de Dropbox",
  "Google Drive permission was not granted. Disconnect Google Drive in Settings, then reconnect and allow Drive access.":
    "No se ha concedido el permiso de Google Drive. Desconecta Google Drive en Ajustes, vuelve a conectarlo y permite el acceso a Drive.",
  "Google Drive sync isn't available in this build. Get the full build from Google Play or GitHub for Google Drive sync.":
    "La sincronización con Google Drive no está disponible en esta versión. Consigue la versión completa en Google Play o GitHub.",
  "No Google account found. Add one in your phone's Settings > Accounts, update Google Play services, then try again.":
    "No se ha encontrado ninguna cuenta de Google. Añade una en Ajustes > Cuentas de tu teléfono, actualiza los Servicios de Google Play y vuelve a intentarlo.",
  "Google Sign-In Failed": "No se ha podido iniciar sesión en Google",
  "Google Drive permission was not granted. Disconnect and reconnect Google Drive in Settings.":
    "No se ha concedido el permiso de Google Drive. Desconecta Google Drive en Ajustes y vuelve a conectarlo.",
  "Connected to Google Drive as {email}": "Conectado a Google Drive como {email}",
  "Failed to connect to Google Drive.": "No se ha podido conectar con Google Drive.",
  "Continue signing in to Google in your browser.":
    "Continúa el inicio de sesión de Google en tu navegador.",
  "Google Sign-In Error (Non-OAuth)": "Error al iniciar sesión en Google (no es de OAuth)",
  "Connected to Google Drive": "Conectado a Google Drive",
  "Notes synced successfully!": "¡Notas sincronizadas!",
  "Sync failed. Please reconnect Google Drive.": "Error al sincronizar. Vuelve a conectar Google Drive.",
  "Re-authenticating...": "Volviendo a autenticar...",
  "Google Drive session expired. Please reconnect.":
    "La sesión de Google Drive ha caducado. Vuelve a conectarte.",
  "Disconnected from Google Drive.": "Desconectado de Google Drive.",
  "Disconnected from kDrive.": "Desconectado de kDrive.",
  "Notes synced with kDrive!": "¡Notas sincronizadas con kDrive!",
  "kDrive sync failed.": "Error al sincronizar con kDrive.",
  "kDrive didn't allow Open Keep to use that folder. Check your access to it, then sync again.":
    "kDrive no ha permitido que Open Keep use esa carpeta. Comprueba que tienes acceso y vuelve a sincronizar.",
  "kDrive rejected the saved token. Please reconnect.":
    "kDrive ha rechazado el token guardado. Vuelve a conectarte.",
  "Couldn't connect to kDrive.": "No se ha podido conectar con kDrive.",
  "Connected to kDrive!": "¡Conectado a kDrive!",
  "Please connect to kDrive first.": "Conéctate antes a kDrive.",
  "Folder: {name}": "Carpeta: {name}",
  "Claude added to \"{title}\"": "Claude ha añadido texto a «{title}»",
  "Claude added to the start of \"{title}\"": "Claude ha añadido texto al principio de «{title}»",
  "Undone": "Deshecho",
  "Claude created \"{title}\"": "Claude ha creado «{title}»",
  "Claude edited \"{title}\"": "Claude ha editado «{title}»",
  "Claude added {count} item to \"{title}\"": "Claude ha añadido {count} elemento a «{title}»",
  "Claude added {count} items to \"{title}\"": "Claude ha añadido {count} elementos a «{title}»",
  "Claude ticked {count} item in \"{title}\"": "Claude ha marcado {count} elemento en «{title}»",
  "Claude ticked {count} items in \"{title}\"": "Claude ha marcado {count} elementos en «{title}»",
  "Claude unticked {count} item in \"{title}\"": "Claude ha desmarcado {count} elemento en «{title}»",
  "Claude unticked {count} items in \"{title}\"": "Claude ha desmarcado {count} elementos en «{title}»",
  "Claude edited an item in \"{title}\"": "Claude ha editado un elemento de «{title}»",
  "Claude removed {count} item from \"{title}\"": "Claude ha quitado {count} elemento de «{title}»",
  "Claude removed {count} items from \"{title}\"": "Claude ha quitado {count} elementos de «{title}»",
  "Claude deleted \"{title}\"": "Claude ha eliminado «{title}»",
  "Claude tagged \"{title}\"": "Claude ha etiquetado «{title}»",
  "Claude untagged \"{title}\"": "Claude ha quitado etiquetas de «{title}»",
  "Claude renamed tag \"{from}\" to \"{to}\" on {count} note":
    "Claude ha cambiado la etiqueta «{from}» por «{to}» en {count} nota",
  "Claude renamed tag \"{from}\" to \"{to}\" on {count} notes":
    "Claude ha cambiado la etiqueta «{from}» por «{to}» en {count} notas",
  "Claude removed tag \"{tag}\" from {count} note": "Claude ha quitado la etiqueta «{tag}» de {count} nota",
  "Claude removed tag \"{tag}\" from {count} notes": "Claude ha quitado la etiqueta «{tag}» de {count} notas",
  "New pairing token generated - update it in your AI tool":
    "Nuevo token de emparejamiento generado: actualízalo en tu herramienta de IA",
  "AI access disconnected": "Acceso de la IA desconectado",
  "untitled note": "nota sin título",
  "position {position} of {count}": "posición {position} de {count}",
  "Picked up {note}, {place}.": "Has cogido {note}, {place}.",
  "Moved {note} to {place}.": "Has movido {note} a la {place}.",
  "Dropped {note} at {place}.": "Has soltado {note} en la {place}.",
  "Moving {note} cancelled. It is back where it was.":
    "Movimiento de {note} cancelado. Ha vuelto a su sitio.",
  "Press Enter to open the note. To move it, press Space, use the arrow keys, then press Space to drop it or Escape to cancel.":
    "Pulsa Intro para abrir la nota. Para moverla, pulsa Espacio, usa las flechas y pulsa Espacio para soltarla o Escape para cancelar.",
  "Failed to connect to OneDrive.": "No se ha podido conectar con OneDrive.",
  "Notes synced with OneDrive!": "¡Notas sincronizadas con OneDrive!",
  "OneDrive sync failed. Please reconnect.": "Error al sincronizar con OneDrive. Vuelve a conectarte.",
  "OneDrive denied Open Keep access to its folder. Disconnect OneDrive in Settings, then reconnect and allow access.":
    "OneDrive no ha permitido que Open Keep acceda a su carpeta. Desconecta OneDrive en Ajustes, vuelve a conectarlo y permite el acceso.",
  "Please connect to OneDrive first.": "Conéctate antes a OneDrive.",
  "Disconnected from OneDrive.": "Desconectado de OneDrive.",
  "{username} on {host}": "{username} en {host}",
  "Disconnected from WebDAV.": "Desconectado de WebDAV.",
  "Notes synced with WebDAV!": "¡Notas sincronizadas con WebDAV!",
  "WebDAV sync failed.": "Error al sincronizar con WebDAV.",
  "Your WebDAV server didn't allow Open Keep to use that folder. Check the account's access to it, then sync again.":
    "Tu servidor WebDAV no ha permitido que Open Keep use esa carpeta. Comprueba que la cuenta tiene acceso y vuelve a sincronizar.",
  "Your WebDAV server rejected the saved password. Please reconnect.":
    "Tu servidor WebDAV ha rechazado la contraseña guardada. Vuelve a conectarte.",
  "Enter your WebDAV username.": "Introduce tu usuario de WebDAV.",
  "Enter your WebDAV password or app password.":
    "Introduce tu contraseña de WebDAV o una contraseña de aplicación.",
  "Couldn't connect to the WebDAV server.": "No se ha podido conectar con el servidor WebDAV.",
  "Connected to WebDAV!": "¡Conectado a WebDAV!",
  "Please connect to WebDAV first.": "Conéctate antes a WebDAV.",
  "Unlock Open Keep": "Desbloquear Open Keep",
  "Couldn't paste that image. Save it to your device, then use Add image.":
    "No se ha podido pegar esa imagen. Guárdala en tu dispositivo y usa Añadir imagen.",
  "Please enter your App Lock PIN to restore cloud data.":
    "Introduce tu PIN de bloqueo de la app para restaurar los datos de la nube.",
  "Incorrect PIN. Enter the App Lock PIN from your other device.":
    "PIN incorrecto. Introduce el PIN de bloqueo de la app de tu otro dispositivo.",
  "Sync failed and your local notes couldn't be saved back yet. Keep the app open and sync again.":
    "La sincronización ha fallado y todavía no se han podido volver a guardar tus notas locales. Deja la app abierta y sincroniza otra vez.",
  "Local database access failed. Notes are safe — please restart the app.":
    "No se ha podido acceder a la base de datos local. Las notas están a salvo: reinicia la app.",
  "{service} session expired. Please reconnect.": "La sesión de {service} ha caducado. Vuelve a conectarte.",
  "Cloud notes could not be decrypted. They may be locked with an old, unknown key.":
    "No se han podido descifrar las notas de la nube. Puede que estén protegidas con una clave antigua desconocida.",
  "Downloading Open Keep {version}…": "Descargando Open Keep {version}…",
  "The update couldn't be installed. Open Keep will offer it again later.":
    "No se ha podido instalar la actualización. Open Keep volverá a ofrecerla más adelante.",
  "Open Keep {version} is available": "Open Keep {version} está disponible",
  "It restarts the app; your notes are kept.": "Se reiniciará la app; tus notas se conservan.",
  "Failed to finalize Dropbox login.": "No se ha podido completar el inicio de sesión en Dropbox.",
  "Signed in to Google": "Sesión iniciada en Google",
  "You can close this tab and go back to Open Keep.": "Puedes cerrar esta pestaña y volver a Open Keep.",
  "Couldn't start Google sign-in: ports {ports} are all in use on this computer.":
    "No se ha podido iniciar sesión en Google: los puertos {ports} están ocupados en este ordenador.",
  "Google sign-in timed out. Try again.":
    "El inicio de sesión en Google ha tardado demasiado. Vuelve a intentarlo.",
  "Google sign-in returned an unexpected response. Try again.":
    "El inicio de sesión en Google ha devuelto una respuesta inesperada. Vuelve a intentarlo.",
  "Google sign-in was cancelled.": "Se ha cancelado el inicio de sesión en Google.",
  "Google sign-in failed ({error}).": "Error al iniciar sesión en Google ({error}).",
  "Google sign-in didn't return a code. Try again.":
    "El inicio de sesión en Google no ha devuelto ningún código. Vuelve a intentarlo.",
  "Paste the folder's full address from kDrive. It starts with https://":
    "Pega la dirección completa de la carpeta de kDrive. Empieza por https://",
  "That isn't a kDrive address. Open the folder in kDrive in your browser and copy its address.":
    "Esa no es una dirección de kDrive. Abre la carpeta de kDrive en tu navegador y copia su dirección.",
  "That's a shared link, which kDrive only lets apps read. Open the folder in kDrive and copy its address instead.":
    "Ese es un enlace compartido, y kDrive solo permite que las apps lo lean. Abre la carpeta en kDrive y copia su dirección.",
  "That address doesn't point to a folder. Open the folder in kDrive and copy its address.":
    "Esa dirección no lleva a una carpeta. Abre la carpeta en kDrive y copia su dirección.",
  "Couldn't reach kDrive. Check your connection.":
    "No se ha podido conectar con kDrive. Comprueba tu conexión.",
  "kDrive didn't accept that token. Check it has the \"drive\" permission and belongs to this kDrive.":
    "kDrive no ha aceptado ese token. Comprueba que tiene el permiso «drive» y que es de este kDrive.",
  "That token isn't allowed to use this folder.": "Ese token no tiene permiso para usar esta carpeta.",
  "Couldn't find that folder in your kDrive.": "No se ha encontrado esa carpeta en tu kDrive.",
  "kDrive answered with an error ({status}).": "kDrive ha respondido con un error ({status}).",
  "That address is a file. Open a folder in kDrive and copy its address.":
    "Esa dirección es de un archivo. Abre una carpeta en kDrive y copia su dirección.",
  "You can't add files to that folder. Choose another one.":
    "No puedes añadir archivos a esa carpeta. Elige otra.",
  "Another device kept changing your notes during sync. Try again in a moment.":
    "Otro dispositivo ha estado cambiando tus notas durante la sincronización. Vuelve a intentarlo dentro de un momento.",
  "Couldn't find the folder in your kDrive. Reconnect and choose another one.":
    "No se ha encontrado la carpeta en tu kDrive. Vuelve a conectarte y elige otra.",
  "kDrive is getting too many requests. Try again in a minute.":
    "kDrive está recibiendo demasiadas peticiones. Vuelve a intentarlo dentro de un minuto.",
  "Coral": "Coral",
  "Peach": "Melocotón",
  "Sand": "Arena",
  "Mint": "Menta",
  "Sage": "Salvia",
  "Fog": "Niebla",
  "Storm": "Tormenta",
  "Dusk": "Anochecer",
  "Blossom": "Flor",
  "Clay": "Arcilla",
  "Chalk": "Tiza",
  "Connected to OneDrive as {username}": "Conectado a OneDrive como {username}",
  "Failed to finalize OneDrive login.": "No se ha podido completar el inicio de sesión en OneDrive.",
  "New PIN must be 4-6 digits long": "El PIN nuevo debe tener entre 4 y 6 dígitos",
  "PIN must be 4-6 digits long": "El PIN debe tener entre 4 y 6 dígitos",
  "New PIN must contain only numbers": "El PIN nuevo solo puede contener números",
  "PIN must contain only numbers": "El PIN solo puede contener números",
  "New PINs do not match": "Los PIN nuevos no coinciden",
  "PINs do not match": "Los PIN no coinciden",
  "New PIN must be different from current PIN": "El PIN nuevo debe ser distinto del actual",
  "the App Store": "App Store",
  "A new version of Open Keep is ready": "Hay una nueva versión de Open Keep",
  "Google Play billing isn't available on this device. Check you're signed in to the Play Store.":
    "La facturación de Google Play no está disponible en este dispositivo. Comprueba que has iniciado sesión en Play Store.",
  "Couldn't reach Google Play. Check your connection and try again.":
    "No se ha podido conectar con Google Play. Comprueba tu conexión y vuelve a intentarlo.",
  "This plan isn't available in your country.": "Este plan no está disponible en tu país.",
  "You already have this subscription.": "Ya tienes esta suscripción.",
  "Google Play is still finishing the last purchase.":
    "Google Play todavía está terminando la última compra.",
  "Something went wrong with Google Play. Please try again.":
    "Algo ha ido mal con Google Play. Vuelve a intentarlo.",
  "Enter your server's WebDAV address.": "Introduce la dirección WebDAV de tu servidor.",
  "That doesn't look like a web address. It should start with https://":
    "Eso no parece una dirección web. Debería empezar por https://",
  "The WebDAV address must start with https://": "La dirección WebDAV tiene que empezar por https://",
  "Put the username and password in their own fields, not in the address.":
    "Pon el usuario y la contraseña en sus campos, no en la dirección.",
  "The folder name can't contain \".\" or \"..\".": "El nombre de la carpeta no puede contener «.» ni «..».",
  "Couldn't reach the WebDAV server.": "No se ha podido conectar con el servidor WebDAV.",
  "Couldn't reach the WebDAV server. Check the address and your connection.":
    "No se ha podido conectar con el servidor WebDAV. Comprueba la dirección y tu conexión.",
  "Couldn't reach the WebDAV server. Check the address, and that the server allows requests from this site (CORS).":
    "No se ha podido conectar con el servidor WebDAV. Comprueba la dirección y que el servidor permita peticiones desde este sitio (CORS).",
  "The folder \"{folder}\" doesn't exist on your WebDAV server. Create it there, then sync again.":
    "La carpeta «{folder}» no existe en tu servidor WebDAV. Créala allí y vuelve a sincronizar.",
  "The server didn't accept that username and password.":
    "El servidor no ha aceptado ese usuario y contraseña.",
  "That account isn't allowed to use this folder.": "Esa cuenta no tiene permiso para usar esta carpeta.",
  "That address isn't a WebDAV folder. Check it in your server's settings.":
    "Esa dirección no es de una carpeta WebDAV. Compruébala en los ajustes de tu servidor.",
  "The WebDAV server answered with an error ({status}).":
    "El servidor WebDAV ha respondido con un error ({status}).",
  "Couldn't find the folder on your WebDAV server. Check the address and folder.":
    "No se ha encontrado la carpeta en tu servidor WebDAV. Comprueba la dirección y la carpeta.",
  "Your WebDAV server is out of space.": "Tu servidor WebDAV no tiene espacio libre.",
  "Exported all notes ({binnedCount} in the bin were not included)":
    "Todas las notas exportadas (sin incluir las de la papelera: {binnedCount})",
  "Exported all notes": "Todas las notas exportadas",
  "Storage is full. Your change was not saved.":
    "El almacenamiento está lleno. No se ha guardado el cambio.",
  "Export All": "Exportar todo",
  "Failed to save note. Your change was not persisted.":
    "No se ha podido guardar la nota. No se ha conservado el cambio.",
  "Failed to delete note.": "No se ha podido eliminar la nota.",
  "Synced with {name}": "Sincronizado con {name}",
  "Notes in the Bin are deleted automatically after 30 days.":
    "Las notas de la papelera se eliminan automáticamente a los 30 días.",
  "Note permanently deleted": "Nota eliminada definitivamente",
  "Note moved to Bin": "Nota movida a la papelera",
  "Note restored": "Nota restaurada",
  "Sorted by your custom order": "Ordenadas según tu orden personalizado",
  "Shared text saved as a new note": "Texto compartido guardado como nota nueva",
  "{count} notes archived": "{count} notas archivadas",
  "{count} notes unarchived": "{count} notas desarchivadas",
  "Notes permanently deleted": "Notas eliminadas definitivamente",
  "{count} note can't be deleted yet — the Bin removes notes automatically after 30 days.":
    "{count} nota aún no se puede eliminar: la papelera elimina las notas automáticamente a los 30 días.",
  "{count} notes can't be deleted yet — the Bin removes notes automatically after 30 days.":
    "{count} notas aún no se pueden eliminar: la papelera elimina las notas automáticamente a los 30 días.",
  "{count} notes moved to Bin": "{count} notas movidas a la papelera",
  "Notes restored": "Notas restauradas",
  "Exported notes": "Notas exportadas",
  "Label \"{tag}\" already exists": "La etiqueta «{tag}» ya existe",
  "Label \"{tag}\" created": "Etiqueta «{tag}» creada",
  "Pull to sync": "Tira para sincronizar",
  "Local notes storage is unreadable": "No se puede leer el almacenamiento local de notas",
  "Your notes could not be loaded. A backup of the corrupt data has been quarantined.":
    "No se han podido cargar tus notas. Se ha guardado aparte una copia de los datos dañados.",
  "Download backup copy": "Descargar copia de seguridad",
  "Unable to read notes": "No se pueden leer las notas",
  "Your notes have not been deleted. Cloud sync is paused. Please restart the app. Do not use \"Reset\" or \"Forgot PIN\".":
    "Tus notas no se han eliminado. La sincronización en la nube está en pausa. Reinicia la app. No uses «Restablecer» ni «¿Has olvidado el PIN?».",
  "Notes in the bin will be deleted after 30 days.": "Las notas de la papelera se eliminarán a los 30 días.",
  "Pinned notes": "Notas fijadas",
  "PINNED": "FIJADAS",
  "Other notes": "Otras notas",
  "OTHERS": "OTRAS",
  "Imported notes were trimmed to fit length limits.":
    "Se han recortado las notas importadas para ajustarlas al límite de longitud.",
  "Navigation menu": "Menú de navegación",
  "Oops! Page not found": "¡Vaya! Página no encontrada",
  "Return to Home": "Volver al inicio",
  "No supported import format detected in the provided files.":
    "Los archivos no tienen ningún formato de importación compatible.",
  "Later today": "Hoy, más tarde",
  "Tomorrow morning": "Mañana por la mañana",
  "Next {weekdayName}": "El próximo {weekdayName}",
  "Choose a date and time": "Elegir fecha y hora",
  "Open Keep reminder": "Recordatorio de Open Keep",
  "Reminder": "Recordatorio",
  "Today, {timeStr}": "Hoy, {timeStr}",
  "Tomorrow, {timeStr}": "Mañana, {timeStr}",
  "You have a note reminder.": "Tienes un recordatorio de una nota.",

  // Shared notes
  "Couldn't reach the shared notes server. Check your connection.":
    "No se ha podido conectar con el servidor de notas compartidas. Comprueba tu conexión.",
  "That address didn't answer like a shared notes server.":
    "Esa dirección no ha respondido como un servidor de notas compartidas.",
  "The server didn't accept that access code.":
    "El servidor no ha aceptado ese código de acceso.",
  "This note is no longer shared.":
    "Esta nota ya no se comparte.",
  "That shared note doesn't exist any more.":
    "Esa nota compartida ya no existe.",
  "That invitation isn't valid. Ask for it to be sent again.":
    "Esa invitación no es válida. Pide que te la envíen otra vez.",
  "This note is too long to share.":
    "Esta nota es demasiado larga para compartirla.",
  "Something went wrong with the shared note. Try again.":
    "Ha habido un problema con la nota compartida. Inténtalo de nuevo.",
  "{title} (your version)":
    "{title} (tu versión)",
  "A shared note was changed in a way that couldn't be combined with yours, so your version was kept as a separate note.":
    "Una nota compartida ha cambiado de forma que no se podía combinar con la tuya, así que tu versión se ha guardado como una nota aparte.",
  "\"{title}\" is no longer shared. You keep your copy.":
    "«{title}» ya no se comparte. Conservas tu copia.",
  "\"{title}\" is too long to share, so your latest changes haven't been sent.":
    "«{title}» es demasiado larga para compartirla, así que tus últimos cambios no se han enviado.",
  "Enter the server's address. It starts with https://":
    "Escribe la dirección del servidor. Empieza por https://",
  "Shared notes server saved":
    "Servidor de notas compartidas guardado",
  "Server address": "Dirección del servidor",
  "Access code":
    "Código de acceso",
  "Whoever set up the server chose it. Only sharing your own notes needs it, not opening an invitation.":
    "Lo eligió quien creó el servidor. Solo hace falta para compartir tus notas, no para abrir una invitación.",
  "Save server":
    "Guardar servidor",
  "QR code of the invitation":
    "Código QR de la invitación",
  "Couldn't copy the invitation":
    "No se ha podido copiar la invitación",
  "Invitation copied":
    "Invitación copiada",
  "I'm sharing a note with you on Open Keep:":
    "Comparto contigo una nota de Open Keep:",
  "Send invitation":
    "Enviar invitación",
  "Stopped sharing the note":
    "Has dejado de compartir la nota",
  "You left the shared note":
    "Has salido de la nota compartida",
  "Shared note":
    "Nota compartida",
  "Share with other people":
    "Compartir con otras personas",
  "Anyone with this invitation can read and change the note, so send it only to people you trust.":
    "Cualquiera que tenga esta invitación puede leer y cambiar la nota, así que envíala solo a personas de confianza.",
  "You'll get an invitation to send. Whoever opens it gets this note, and changes made by any of you reach everyone. Your other notes stay private.":
    "Obtendrás una invitación para enviar. Quien la abra recibirá esta nota, y los cambios que haga cualquiera llegarán a todos. El resto de tus notas sigue siendo privado.",
  "Shared notes travel through a small server that can't read them. Add yours to start sharing.":
    "Las notas compartidas pasan por un pequeño servidor que no puede leerlas. Añade el tuyo para empezar a compartir.",
  "Copy invitation":
    "Copiar invitación",
  "Images aren't shared. They stay only in your copy.":
    "Las imágenes no se comparten. Solo se quedan en tu copia.",
  "The invitation will stop working for everyone. Each person keeps their copy, but it won't update any more.":
    "La invitación dejará de funcionar para todos. Cada persona conserva su copia, pero ya no se actualizará.",
  "You'll keep your copy, but it won't update any more. The others go on sharing the note.":
    "Conservarás tu copia, pero ya no se actualizará. Los demás seguirán compartiendo la nota.",
  "Stop sharing":
    "Dejar de compartir",
  "Leave shared note":
    "Salir de la nota compartida",
  "Create invitation":
    "Crear invitación",
  "Add this shared note?":
    "¿Añadir esta nota compartida?",
  "You've been invited to a note through {server}. It will appear with your notes, and changes made by any of you reach everyone who has it.":
    "Te han invitado a una nota a través de {server}. Aparecerá con tus notas, y los cambios que haga cualquiera llegarán a todos los que la tengan.",
  "Add note":
    "Añadir nota",
  "That isn't a complete invitation. Copy the whole link.":
    "Esa invitación no está completa. Copia el enlace entero.",
  "Shared notes":
    "Notas compartidas",
  "Open an invitation":
    "Abrir una invitación",
  "Paste the link you were sent":
    "Pega el enlace que te han enviado",
  "Open":
    "Abrir",
  "To share your own notes, add your shared notes server. It passes them between people encrypted, and can't read them. Then open a note and choose \"Share with other people\".":
    "Para compartir tus notas, añade tu servidor de notas compartidas. Las hace llegar cifradas a los demás y no puede leerlas. Después, abre una nota y elige «Compartir con otras personas».",
  "Shared":
    "Compartida",
  "Write something in the note first":
    "Escribe algo en la nota primero",
};
