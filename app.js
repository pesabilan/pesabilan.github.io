let panier = [];
        let modeDocument = 'facture';
        let currentDocumentCreatedAt = new Date().toISOString();

        // Gestion de la monnaie via localStorage
        let deviseActuelle = localStorage.getItem('pe_devise') || "CDF";

        // Initialisation du sélecteur de monnaie
        const selectDevise = document.getElementById('devise-select');
        const inputDeviseLibre = document.getElementById('devise-libre');

        if (["CDF", "USD", "EURO", "FCFA"].includes(deviseActuelle)) {
            selectDevise.value = deviseActuelle;
            inputDeviseLibre.classList.add('hidden');
        } else {
            selectDevise.value = "AUTRE";
            inputDeviseLibre.value = deviseActuelle;
            inputDeviseLibre.classList.remove('hidden');
        }

        function ouvrirAProposPesa() {
            const modal = document.getElementById('pesa-about-modal');
            if (modal) { modal.classList.remove('hidden'); document.body.style.overflow = 'hidden'; }
        }
        function fermerAProposPesa() {
            const modal = document.getElementById('pesa-about-modal');
            if (modal) { modal.classList.add('hidden'); document.body.style.overflow = ''; }
        }
        // Identité et personnalisation de l’entreprise, conservées localement.
        const ENTREPRISE_STORAGE_KEY = 'pesa_bilan_identite_entreprise_v1';
        let logoEntrepriseEnCours = '', cachetEntrepriseEnCours = '', signatureEntrepriseEnCours = '';
        function chargerIdentiteEntreprise() {
            try {
                const d = JSON.parse(localStorage.getItem(ENTREPRISE_STORAGE_KEY) || '{}');
                ['nom','telephone','adresse','email','rccm','nif','logoBase64','cachet','signature','redacteur','couleur','modeleDocument','couleurDocument','couleurSecondaire','fondEnteteDocument','fondNoteDocument','couleurMentionsDocument'].forEach(k=>{ if (typeof d[k] === 'string') CONFIG_BOUTIQUE[k] = d[k]; }); if(typeof d.qrFactures==='boolean')CONFIG_BOUTIQUE.qrFactures=d.qrFactures; if(typeof d.qrDevis==='boolean')CONFIG_BOUTIQUE.qrDevis=d.qrDevis; if(typeof d.qrRecus==='boolean')CONFIG_BOUTIQUE.qrRecus=d.qrRecus;
                // Migration de l’ancien format local
                if (d.logo && !CONFIG_BOUTIQUE.logoBase64) CONFIG_BOUTIQUE.logoBase64 = d.logo;
            } catch (e) { console.warn('Identité entreprise locale illisible.', e); }
        }
        function appliquerCouleurEntreprise() {
            const c = CONFIG_BOUTIQUE.couleur || '#059669';
            document.documentElement.style.setProperty('--couleur-entreprise', c);
            document.querySelectorAll('button.bg-emerald-600,button.bg-emerald-700,button.bg-blue-600').forEach(b=>{b.style.backgroundColor=c;});
            document.querySelectorAll('button[class*="hover:bg-emerald-700"],button[class*="hover:bg-emerald-800"]').forEach(b=>b.style.setProperty('--tw-bg-opacity','1'));
            const meta=document.querySelector('meta[name="theme-color"]'); if(meta) meta.content=c;
        }
        function appliquerStyleDocuments() {
            const cfg = CONFIG_BOUTIQUE;
            const primaire = cfg.couleurDocument || cfg.couleur || '#059669';
            const secondaire = cfg.couleurSecondaire || '#334155';
            const fondEntete = cfg.fondEnteteDocument || '#f1f5f9';
            const fondNote = cfg.fondNoteDocument || '#f8fafc';
            const couleurMentions = cfg.couleurMentionsDocument || secondaire;
            const modele = ['classique','moderne','elegant'].includes(cfg.modeleDocument) ? cfg.modeleDocument : 'classique';
            ['invoice-preview','receipt-preview'].forEach(id => {
                const el = document.getElementById(id); if (!el) return;
                el.dataset.documentTemplate = modele;
                el.style.setProperty('--doc-primary', primaire);
                el.style.setProperty('--doc-secondary', secondaire);
                el.style.setProperty('--doc-header', fondEntete);
                el.style.setProperty('--doc-note', fondNote);
                el.style.setProperty('--doc-company-text', couleurMentions);
            });
        }
        function actualiserEnteteEntreprise() {
            const set=(id,val)=>{const e=document.getElementById(id); if(e){e.textContent=val||'';e.classList.toggle('hidden',!val);}};
            set('preview-shop-name',CONFIG_BOUTIQUE.nom); set('preview-shop-address',CONFIG_BOUTIQUE.adresse); set('preview-shop-phone',CONFIG_BOUTIQUE.telephone); set('preview-shop-email',CONFIG_BOUTIQUE.email);
            const legal=[CONFIG_BOUTIQUE.rccm?'RCCM : '+CONFIG_BOUTIQUE.rccm:'',CONFIG_BOUTIQUE.nif?'NIF : '+CONFIG_BOUTIQUE.nif:''].filter(Boolean).join(' · '); set('preview-shop-legal',legal);
            const logo=document.getElementById('preview-logo'); logo.src=CONFIG_BOUTIQUE.logoBase64||''; logo.classList.toggle('hidden',!CONFIG_BOUTIQUE.logoBase64);
            const auth=document.getElementById('preview-authentication');
            const author=CONFIG_BOUTIQUE.redacteur||''; document.getElementById('preview-author').textContent=author; document.getElementById('preview-author-wrap').classList.toggle('hidden',!author);
            [['cachet','preview-cachet','preview-cachet-wrap'],['signature','preview-signature','preview-signature-wrap']].forEach(([k,imgId,wrapId])=>{document.getElementById(imgId).src=CONFIG_BOUTIQUE[k]||'';document.getElementById(wrapId).classList.toggle('hidden',!CONFIG_BOUTIQUE[k]);});
            const qrActifFooter=modeDocument==='devis'?CONFIG_BOUTIQUE.qrDevis===true:CONFIG_BOUTIQUE.qrFactures===true; auth.classList.toggle('hidden',!(author||CONFIG_BOUTIQUE.cachet||CONFIG_BOUTIQUE.signature||qrActifFooter)); appliquerCouleurEntreprise(); appliquerStyleDocuments(); actualiserIdentiteInstallation();
        }
        function ouvrirParametresEntreprise() {
            const fields={nom:'entreprise-nom',telephone:'entreprise-telephone',adresse:'entreprise-adresse',email:'entreprise-email',rccm:'entreprise-rccm',nif:'entreprise-nif',redacteur:'entreprise-redacteur'};
            Object.entries(fields).forEach(([k,id])=>document.getElementById(id).value=CONFIG_BOUTIQUE[k]||'');
            document.getElementById('entreprise-couleur').value=CONFIG_BOUTIQUE.couleur||'#059669';
            document.getElementById('entreprise-modele-document').value=CONFIG_BOUTIQUE.modeleDocument||'classique';
            document.getElementById('entreprise-couleur-document').value=CONFIG_BOUTIQUE.couleurDocument||CONFIG_BOUTIQUE.couleur||'#059669';
            document.getElementById('entreprise-couleur-secondaire').value=CONFIG_BOUTIQUE.couleurSecondaire||'#334155';
            document.getElementById('entreprise-fond-entete').value=CONFIG_BOUTIQUE.fondEnteteDocument||'#f1f5f9';
            document.getElementById('entreprise-fond-note').value=CONFIG_BOUTIQUE.fondNoteDocument||'#f8fafc';
            document.getElementById('entreprise-couleur-mentions').value=CONFIG_BOUTIQUE.couleurMentionsDocument||CONFIG_BOUTIQUE.couleurSecondaire||'#334155';
            document.getElementById('entreprise-qr-factures').checked=CONFIG_BOUTIQUE.qrFactures===true; document.getElementById('entreprise-qr-devis').checked=CONFIG_BOUTIQUE.qrDevis===true; document.getElementById('entreprise-qr-recus').checked=CONFIG_BOUTIQUE.qrRecus===true;
            logoEntrepriseEnCours=CONFIG_BOUTIQUE.logoBase64||''; cachetEntrepriseEnCours=CONFIG_BOUTIQUE.cachet||''; signatureEntrepriseEnCours=CONFIG_BOUTIQUE.signature||'';
            actualiserApercuLogoEntreprise(); actualiserApercuImage('cachet',cachetEntrepriseEnCours); actualiserApercuImage('signature',signatureEntrepriseEnCours);
            document.getElementById('entreprise-settings-modal').classList.remove('hidden'); document.body.style.overflow='hidden'; actualiserApercuParametresDocuments();
        }
        function fermerParametresEntreprise(){document.getElementById('entreprise-settings-modal').classList.add('hidden');document.body.style.overflow='';}
        let typeApercuParametres='facture';
        const PALETTES_DOCUMENTS={
            emerald:{primary:'#047857',secondary:'#334155',mentions:'#334155',header:'#ecfdf5',note:'#f0fdf4'},
            navy:{primary:'#1e3a8a',secondary:'#334155',mentions:'#1e293b',header:'#eff6ff',note:'#f8fafc'},
            burgundy:{primary:'#9f1239',secondary:'#4c1d2a',mentions:'#4c1d2a',header:'#fff1f2',note:'#fff7f8'},
            charcoal:{primary:'#334155',secondary:'#0f172a',mentions:'#1e293b',header:'#f1f5f9',note:'#f8fafc'},
            teal:{primary:'#0f766e',secondary:'#134e4a',mentions:'#134e4a',header:'#f0fdfa',note:'#f0fdfa'},
            copper:{primary:'#9a3412',secondary:'#431407',mentions:'#431407',header:'#fff7ed',note:'#fffbeb'}
        };
        function appliquerPaletteDocument(nom){
            const p=PALETTES_DOCUMENTS[nom];if(!p)return;
            const valeurs={'entreprise-couleur-document':p.primary,'entreprise-couleur-secondaire':p.secondary,'entreprise-couleur-mentions':p.mentions,'entreprise-fond-entete':p.header,'entreprise-fond-note':p.note};
            Object.entries(valeurs).forEach(([id,c])=>{const e=document.getElementById(id);if(e)e.value=c;});
            actualiserApercuParametresDocuments();
        }
        function luminanceHex(hex){const v=(hex||'#000000').replace('#','');if(!/^[0-9a-f]{6}$/i.test(v))return 0;const rgb=[0,2,4].map(i=>parseInt(v.slice(i,i+2),16)/255).map(x=>x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4));return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];}
        function contrasteHex(a,b){const x=luminanceHex(a),y=luminanceHex(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
        function verifierContrasteDocuments(mentions,primaire,secondaire,header,note){
            const alertEl=document.getElementById('doc-contrast-warning');if(!alertEl)return;
            const mauvais=contrasteHex(mentions,'#ffffff')<4.5||contrasteHex(mentions,header)<4.5||contrasteHex(primaire,'#ffffff')<4.5||contrasteHex(secondaire,header)<4.5||contrasteHex('#334155',note)<4.5;
            alertEl.classList.toggle('hidden',!mauvais);
        }
        document.querySelectorAll('[data-doc-palette]').forEach(b=>b.addEventListener('click',()=>appliquerPaletteDocument(b.dataset.docPalette)));
        function actualiserApercuParametresDocuments(){
            const preview=document.getElementById('entreprise-document-preview');if(!preview)return;
            const val=id=>document.getElementById(id)?.value||'';
            const primaire=val('entreprise-couleur-document')||'#059669',secondaire=val('entreprise-couleur-secondaire')||'#334155',mentions=val('entreprise-couleur-mentions')||secondaire,header=val('entreprise-fond-entete')||'#f1f5f9',note=val('entreprise-fond-note')||'#f8fafc';
            const modele=['classique','moderne','elegant'].includes(val('entreprise-modele-document'))?val('entreprise-modele-document'):'classique';
            preview.dataset.documentTemplate=modele;preview.style.setProperty('--doc-primary',primaire);preview.style.setProperty('--doc-secondary',secondaire);preview.style.setProperty('--doc-header',header);preview.style.setProperty('--doc-note',note);preview.style.setProperty('--doc-company-text',mentions);
            verifierContrasteDocuments(mentions,primaire,secondaire,header,note);
            const nom=val('entreprise-nom').trim()||'Mon entreprise';document.getElementById('settings-preview-company').textContent=nom;document.getElementById('settings-preview-contact').style.color=mentions;
            const logo=document.getElementById('settings-preview-logo');const src=logoEntrepriseEnCours||CONFIG_BOUTIQUE.logoBase64||'';logo.src=src;logo.classList.toggle('hidden',!src);
            const titres={facture:'FACTURE',devis:'DEVIS',recu:'REÇU'};document.getElementById('settings-preview-title').textContent=titres[typeApercuParametres]||'FACTURE';
            const noteEl=document.getElementById('settings-preview-note');noteEl.innerHTML=typeApercuParametres==='recu'?'<b>Motif :</b> Règlement reçu — Merci pour votre confiance.':typeApercuParametres==='devis'?'<b>Validité :</b> Offre valable 15 jours.':'<b>Note :</b> Merci pour votre confiance.';
            document.querySelectorAll('[data-doc-preview-kind]').forEach(b=>{const active=b.dataset.docPreviewKind===typeApercuParametres;b.classList.toggle('bg-emerald-600',active);b.classList.toggle('text-white',active);b.classList.toggle('bg-white',!active);b.classList.toggle('text-slate-700',!active);b.classList.toggle('border',!active);});
        }
        ['entreprise-modele-document','entreprise-couleur-document','entreprise-couleur-secondaire','entreprise-fond-entete','entreprise-fond-note','entreprise-couleur-mentions','entreprise-nom'].forEach(id=>{const el=document.getElementById(id);el?.addEventListener('input',actualiserApercuParametresDocuments);el?.addEventListener('change',actualiserApercuParametresDocuments);});
        document.querySelectorAll('[data-doc-preview-kind]').forEach(b=>b.addEventListener('click',()=>{typeApercuParametres=b.dataset.docPreviewKind;actualiserApercuParametresDocuments();}));
        function actualiserApercuLogoEntreprise(){const img=document.getElementById('entreprise-logo-apercu'),statut=document.getElementById('entreprise-logo-statut'),retirer=document.getElementById('entreprise-logo-retirer');img.src=logoEntrepriseEnCours||'';img.classList.toggle('hidden',!logoEntrepriseEnCours);statut.textContent=logoEntrepriseEnCours?'Logo prêt à être enregistré.':'Aucun logo personnalisé sélectionné.';retirer.classList.toggle('hidden',!logoEntrepriseEnCours);}
        function actualiserApercuImage(type,data){const img=document.getElementById('entreprise-'+type+'-apercu'),btn=document.getElementById('entreprise-'+type+'-retirer');img.src=data||'';img.classList.toggle('hidden',!data);btn.classList.toggle('hidden',!data);}
        function connecterImageUpload(inputId,type){document.getElementById(inputId).addEventListener('change',function(e){const f=e.target.files&&e.target.files[0];if(!f)return;if(!f.type.startsWith('image/')){alert('Choisissez un fichier image.');e.target.value='';return;}if(f.size>2*1024*1024){alert('Chaque image doit faire 2 Mo maximum.');e.target.value='';return;}const r=new FileReader();r.onload=()=>{if(type==='logo')logoEntrepriseEnCours=String(r.result||'');else if(type==='cachet')cachetEntrepriseEnCours=String(r.result||'');else signatureEntrepriseEnCours=String(r.result||'');if(type==='logo'){actualiserApercuLogoEntreprise();actualiserApercuParametresDocuments();}else actualiserApercuImage(type,type==='cachet'?cachetEntrepriseEnCours:signatureEntrepriseEnCours);};r.onerror=()=>alert('Impossible de lire cette image.');r.readAsDataURL(f);});}
        connecterImageUpload('entreprise-logo-fichier','logo'); connecterImageUpload('entreprise-cachet-fichier','cachet'); connecterImageUpload('entreprise-signature-fichier','signature');

        // Pavé de signature manuscrite : compatible tactile et souris.
        (function initialiserPaveSignature() {
            const canvas = document.getElementById('entreprise-signature-pavé');
            const effacer = document.getElementById('entreprise-signature-effacer-dessin');
            const utiliser = document.getElementById('entreprise-signature-utiliser-dessin');
            const statut = document.getElementById('entreprise-signature-statut-dessin');
            if (!canvas || !effacer || !utiliser || !statut) return;
            const ctx = canvas.getContext('2d');
            let dessinEnCours = false, dessinPresent = false, dernierPoint = null;
            function redimensionnerPave() {
                const rect = canvas.getBoundingClientRect();
                if (!rect.width) return;
                const ratio = Math.max(1, window.devicePixelRatio || 1);
                const ancien = dessinPresent ? canvas.toDataURL('image/png') : '';
                canvas.width = Math.round(rect.width * ratio);
                canvas.height = Math.round(150 * ratio);
                ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
                ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#172554';
                if (ancien) {
                    const image = new Image();
                    image.onload = () => ctx.drawImage(image, 0, 0, rect.width, 150);
                    image.src = ancien;
                }
            }
            function position(e) {
                const r = canvas.getBoundingClientRect();
                return { x: e.clientX - r.left, y: e.clientY - r.top };
            }
            canvas.addEventListener('pointerdown', e => {
                if (e.pointerType === 'mouse' && e.button !== 0) return;
                e.preventDefault(); canvas.setPointerCapture?.(e.pointerId);
                dessinEnCours = true; dernierPoint = position(e);
                ctx.beginPath(); ctx.moveTo(dernierPoint.x, dernierPoint.y); ctx.lineTo(dernierPoint.x + 0.1, dernierPoint.y + 0.1); ctx.stroke();
                dessinPresent = true; statut.textContent = 'Signature en cours de dessin.';
            });
            canvas.addEventListener('pointermove', e => {
                if (!dessinEnCours || !dernierPoint) return;
                e.preventDefault(); const point = position(e);
                ctx.beginPath(); ctx.moveTo(dernierPoint.x, dernierPoint.y); ctx.lineTo(point.x, point.y); ctx.stroke();
                dernierPoint = point;
            });
            function terminerDessin() { dessinEnCours = false; dernierPoint = null; if (dessinPresent) statut.textContent = 'Dessin prêt. Appuyez sur « Utiliser cette signature » pour le valider.'; }
            canvas.addEventListener('pointerup', terminerDessin);
            canvas.addEventListener('pointercancel', terminerDessin);
            canvas.addEventListener('lostpointercapture', terminerDessin);
            effacer.addEventListener('click', () => {
                ctx.clearRect(0, 0, canvas.width, canvas.height); dessinPresent = false;
                statut.textContent = 'Dessin effacé. Vous pouvez recommencer.';
            });
            utiliser.addEventListener('click', () => {
                if (!dessinPresent) { alert('Dessinez d’abord votre signature dans le pavé.'); return; }
                const exportCanvas = document.createElement('canvas');
                exportCanvas.width = canvas.width; exportCanvas.height = canvas.height;
                const exportCtx = exportCanvas.getContext('2d');
                exportCtx.fillStyle = '#ffffff'; exportCtx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
                exportCtx.drawImage(canvas, 0, 0);
                signatureEntrepriseEnCours = exportCanvas.toDataURL('image/png');
                document.getElementById('entreprise-signature-fichier').value = '';
                actualiserApercuImage('signature', signatureEntrepriseEnCours);
                statut.textContent = 'Signature ajoutée. Cliquez sur « Enregistrer » pour la conserver.';
            });
            window.addEventListener('resize', () => { if (!dessinEnCours) redimensionnerPave(); });
            if ('ResizeObserver' in window) new ResizeObserver(() => { if (!dessinEnCours) redimensionnerPave(); }).observe(canvas);
            // Le pavé peut être caché au chargement : ResizeObserver l'initialise à son ouverture.
            requestAnimationFrame(redimensionnerPave);
        })();
        document.getElementById('entreprise-logo-retirer').addEventListener('click',()=>{logoEntrepriseEnCours='';document.getElementById('entreprise-logo-fichier').value='';actualiserApercuLogoEntreprise();actualiserApercuParametresDocuments();});
        ['cachet','signature'].forEach(t=>document.getElementById('entreprise-'+t+'-retirer').addEventListener('click',()=>{if(t==='cachet')cachetEntrepriseEnCours='';else signatureEntrepriseEnCours='';document.getElementById('entreprise-'+t+'-fichier').value='';actualiserApercuImage(t,'');}));
        document.getElementById('entreprise-settings-form').addEventListener('submit',function(event){
            event.preventDefault(); const fields={nom:'entreprise-nom',telephone:'entreprise-telephone',adresse:'entreprise-adresse',email:'entreprise-email',rccm:'entreprise-rccm',nif:'entreprise-nif',redacteur:'entreprise-redacteur'}; const d={};
            Object.entries(fields).forEach(([k,id])=>d[k]=document.getElementById(id).value.trim());
            Object.assign(d,{logoBase64:logoEntrepriseEnCours,cachet:cachetEntrepriseEnCours,signature:signatureEntrepriseEnCours,couleur:document.getElementById('entreprise-couleur').value||'#059669',modeleDocument:document.getElementById('entreprise-modele-document').value||'classique',couleurDocument:document.getElementById('entreprise-couleur-document').value||'#059669',couleurSecondaire:document.getElementById('entreprise-couleur-secondaire').value||'#334155',fondEnteteDocument:document.getElementById('entreprise-fond-entete').value||'#f1f5f9',fondNoteDocument:document.getElementById('entreprise-fond-note').value||'#f8fafc',couleurMentionsDocument:document.getElementById('entreprise-couleur-mentions').value||'#334155',qrFactures:document.getElementById('entreprise-qr-factures').checked,qrDevis:document.getElementById('entreprise-qr-devis').checked,qrRecus:document.getElementById('entreprise-qr-recus').checked});
            try{localStorage.setItem(ENTREPRISE_STORAGE_KEY,JSON.stringify(d));}catch(e){alert('Impossible d’enregistrer. Réduisez la taille des images et réessayez.');return;}
            Object.assign(CONFIG_BOUTIQUE,d); actualiserEnteteEntreprise(); actualiserCodeQR(); fermerParametresEntreprise();
        });
        chargerIdentiteEntreprise();
        appliquerStyleDocuments();


        function actualiserIdentiteInstallation(){
            // L'identité PWA reste stable pour que le navigateur reconnaisse PESA BILAN.
            const nom=(CONFIG_BOUTIQUE.nom||'Pesa Bilan').trim();
            document.title=nom+' — Factures et devis';
            document.querySelector('meta[name="application-name"]')?.setAttribute('content','PESA BILAN');
            document.querySelector('meta[name="apple-mobile-web-app-title"]')?.setAttribute('content','PESA BILAN');
        }
        document.addEventListener('keydown', function(event) {
            if (event.key === 'Escape') { fermerAProposPesa(); fermerParametresEntreprise(); fermerHistoriqueDocuments(); }
        });

        // Gestion du compteur via localStorage
        let numeroFactureActuel = Number(localStorage.getItem('pe_invoice_num') || 1);
        let numeroDevisActuel = Number(localStorage.getItem('pe_quote_num') || 1);

        function getFormattedInvoiceNumber(num) {
            return "FX-" + String(num).padStart(4, '0');
        }
        function getFormattedQuoteNumber(num) {
            return "DEV-" + String(num).padStart(4, '0');
        }
        let modeAvantRecu = 'facture';
        function ouvrirOngletPesa(onglet) {
            const sauvegarde = onglet === 'sauvegarde', recu = onglet === 'recu';
            if (!recu && modeDocument === 'recu') modeDocument = modeAvantRecu;
            document.getElementById('app-workspace').classList.toggle('hidden', sauvegarde || recu);
            document.getElementById('receipt-workspace')?.classList.toggle('hidden', !recu);
            document.getElementById('pesa-backup-panel').classList.toggle('hidden', !sauvegarde);
            ['facture','devis','recu','sauvegarde'].forEach(n => {
                const b = document.getElementById('tab-' + n); if (!b) return;
                b.className = 'py-3 rounded-lg text-sm font-bold ' + (n === onglet ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600');
            });
            if (onglet === 'facture' || onglet === 'devis') changerMode(onglet);
            if (recu) { if (modeDocument !== 'recu') modeAvantRecu = modeDocument; modeDocument = 'recu'; initialiserModuleRecus(); }
            if (sauvegarde) afficherHistoriqueFactures();
        }

        const etatsDocuments = { facture: null, devis: null };
        function capturerEtatDocument() {
            const val = id => document.getElementById(id)?.value ?? '';
            const checked = id => !!document.getElementById(id)?.checked;
            return { panier: panier.map(a=>({...a})), client:val('client-name'), note:val('client-note'), devise:deviseActuelle,
                tva:checked('tva-active'), tauxTVA:val('tva-taux'), tvaBase:val('tva-base')||'complet', deduction:checked('deduction-active'), tauxDeduction:val('deduction-taux'), nomDeduction:val('deduction-nom'), deductionBase:val('deduction-base')||'complet', acompteTaux:val('acompte-taux'), acomptePaye:val('acompte-paye'),
                validite:val('devis-validity'), livraison:val('devis-delivery'), paiement:val('devis-payment'), statut:val('statut-select'), garantie:val('facture-garantie'), createdAt:currentDocumentCreatedAt,
                numeroFacture:val('invoice-number-input'), numeroDevis:val('quote-number-input'), mainOeuvreNom:val('main-oeuvre-nom'), mainOeuvreMontant:val('main-oeuvre-montant'), deplacementNom:val('deplacement-nom'), deplacementMontant:val('deplacement-montant') };
        }
        function restaurerEtatDocument(etat, mode) {
            const set=(id,v)=>{const e=document.getElementById(id);if(e&&v!==undefined)e.value=v;};
            panier = etat?.panier ? etat.panier.map(a=>({...a})) : [];
            set('client-name',etat?.client||''); set('client-note',etat?.note||'');
            set('devis-validity',etat?.validite||''); set('devis-delivery',etat?.livraison||''); set('devis-payment',etat?.paiement||''); set('facture-garantie',etat?.garantie||''); currentDocumentCreatedAt=etat?.createdAt||new Date().toISOString();
            set('statut-select',etat?.statut||'PAYÉ');
            set('main-oeuvre-nom',etat?.mainOeuvreNom||'Main-d’œuvre'); set('main-oeuvre-montant',etat?.mainOeuvreMontant||''); set('deplacement-nom',etat?.deplacementNom||'Frais de déplacement'); set('deplacement-montant',etat?.deplacementMontant||'');
            document.getElementById('main-oeuvre-form')?.classList.toggle('hidden',!(Number(etat?.mainOeuvreMontant)>0)); document.getElementById('deplacement-form')?.classList.toggle('hidden',!(Number(etat?.deplacementMontant)>0));
            document.getElementById('tva-active').checked=!!etat?.tva; set('tva-taux',etat?.tauxTVA||''); set('tva-base',etat?.tvaBase||'complet');
            if(document.getElementById('deduction-active')) document.getElementById('deduction-active').checked=!!etat?.deduction;
            set('deduction-taux',etat?.tauxDeduction||''); set('deduction-nom',etat?.nomDeduction||''); set('deduction-base',etat?.deductionBase||'complet'); set('acompte-taux',etat?.acompteTaux||''); set('acompte-paye',etat?.acomptePaye||'');
            document.getElementById('deduction-options')?.classList.toggle('hidden',!etat?.deduction);
            deviseActuelle=etat?.devise||'CDF';
            if (typeof selectDevise!=='undefined' && selectDevise) { if (["CDF","USD","EURO","FCFA"].includes(deviseActuelle)){selectDevise.value=deviseActuelle;inputDeviseLibre.classList.add('hidden');}else{selectDevise.value='AUTRE';inputDeviseLibre.value=deviseActuelle;inputDeviseLibre.classList.remove('hidden');} }
            set('invoice-number-input',etat?.numeroFacture||getFormattedInvoiceNumber(numeroFactureActuel));
            set('quote-number-input',etat?.numeroDevis||getFormattedQuoteNumber(numeroDevisActuel));
            document.getElementById('preview-client').textContent=etat?.client||'Comptant / Client de passage';
            afficherPanier(); synchroniserApercuDocument();
        }
        function changerMode(mode) {
            const ancienMode = modeDocument;
            if (ancienMode === 'facture' || ancienMode === 'devis') etatsDocuments[ancienMode] = capturerEtatDocument();
            modeDocument = mode;
            const devis = mode === 'devis';
            document.getElementById('tab-facture').className = 'py-3 rounded-lg text-sm font-bold ' + (!devis ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600');
            document.getElementById('tab-devis').className = 'py-3 rounded-lg text-sm font-bold ' + (devis ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600');
            document.getElementById('form-title').innerText = devis ? 'Préparer un devis' : 'Créer une facture';
            document.getElementById('invoice-status-wrap').classList.toggle('hidden', devis);
            document.getElementById('devis-options').classList.toggle('hidden', !devis);
            document.getElementById('garantie-wrap')?.classList.toggle('hidden',devis);
            document.getElementById('invoice-number-input').classList.toggle('hidden', devis);
            document.getElementById('quote-number-input').classList.toggle('hidden', !devis);
            const champNumeroDevis = document.getElementById('quote-number-input');
            if (devis && ancienMode !== 'devis') champNumeroDevis.value = getFormattedQuoteNumber(numeroDevisActuel);
            else if (!champNumeroDevis.value.trim()) champNumeroDevis.value = getFormattedQuoteNumber(numeroDevisActuel);
            document.getElementById('devis-actions').classList.toggle('hidden', !devis);
            document.getElementById('pdf-button').innerHTML = devis ? '<span>📥 Générer le devis PDF</span>' : '<span>📥 Générer la facture PDF</span>';
            document.getElementById('preview-invoice-tag').innerText = devis ? 'DEVIS ' + numeroDevisSaisi() : 'FACTURE ' + document.getElementById('invoice-number-input').value;
            document.getElementById('preview-badge-statut').classList.toggle('hidden', devis);
            document.getElementById('preview-client').previousElementSibling.innerText = devis ? 'Proposition destinée à : ' : 'Facturé à : ';
            document.getElementById('client-note').previousElementSibling.innerText = devis ? 'Note au client (facultatif)' : 'Mot ou note pour le client (facultatif)';
            document.getElementById('client-note').placeholder = devis ? 'Ex. Merci de nous faire part de votre décision.' : 'Ex. Merci pour votre achat. À régler avant vendredi.';
            actualiserLibelleTotal();
            if (ancienMode !== mode) restaurerEtatDocument(etatsDocuments[mode], mode);
            document.getElementById('facture-actions')?.classList.toggle('hidden', devis);
            actualiserNoteApercu();
            mettreAJourTVA();
            synchroniserApercuDocument();
            afficherHistoriqueDevis(); afficherHistoriqueFactures();
        }

        function actualiserNoteApercu() {
            const champNote = document.getElementById('client-note');
            const container = document.getElementById('preview-note-container');
            const textElement = document.getElementById('preview-note-text');
            if (!champNote || !container || !textElement) return;
            const lignes = [];
            const note = champNote.value.trim();
            if (note) lignes.push(note);
            if (modeDocument === 'devis') {
                const validite = document.getElementById('devis-validity')?.value;
                const livraison = document.getElementById('devis-delivery')?.value.trim();
                const paiement = document.getElementById('devis-payment')?.value.trim();
                if (validite) lignes.push('Validité du devis : jusqu’au ' + new Date(validite + 'T00:00:00').toLocaleDateString('fr-FR') + '.');
                if (livraison) lignes.push('Délai de livraison / exécution : ' + livraison);
                if (paiement) lignes.push('Conditions de paiement : ' + paiement);
                lignes.push('Ce document est une proposition commerciale et ne constitue pas une facture.');
            }
            // Des paragraphes séparés évitent que les conditions du devis soient collées.
            textElement.textContent = lignes.join('\n\n');
            textElement.style.whiteSpace = 'pre-line';
            textElement.style.lineHeight = '1.6';
            textElement.style.overflowWrap = 'anywhere';
            container.classList.toggle('hidden', lignes.length === 0);
        }

        function dateLisibleDocument(iso){const d=new Date(iso||Date.now());return Number.isNaN(d.getTime())?new Date().toLocaleDateString('fr-FR'):d.toLocaleDateString('fr-FR');}
        function donneesQRDocument(){
            const devis=modeDocument==='devis'; const numero=(document.getElementById(devis?'quote-number-input':'invoice-number-input')?.value||'').trim();
            const total=document.getElementById('cart-total')?.innerText||'0 '+deviseActuelle;
            const d={type:devis?'DEVIS':'FACTURE',entreprise:CONFIG_BOUTIQUE.nom||'Entreprise',telephone:CONFIG_BOUTIQUE.telephone||'',email:CONFIG_BOUTIQUE.email||'',adresse:CONFIG_BOUTIQUE.adresse||'',numero:numero,client:document.getElementById('client-name')?.value.trim()||'Client non précisé',date_creation:currentDocumentCreatedAt,date_emission:dateLisibleDocument(currentDocumentCreatedAt),montant:total,devise:deviseActuelle};
            if(devis){d.date_expiration=document.getElementById('devis-validity')?.value||'';}else{d.statut_paiement=document.getElementById('statut-select')?.value||'ATTENTE';d.garantie=document.getElementById('facture-garantie')?.value.trim()||'';}
            return d;
        }
        function actualiserCodeQR(){
            const actif=modeDocument==='devis'?CONFIG_BOUTIQUE.qrDevis===true:CONFIG_BOUTIQUE.qrFactures===true;
            const wrap=document.getElementById('preview-qr-wrap'),img=document.getElementById('preview-qr-image'); if(!wrap||!img)return;
            const authFooter=document.getElementById('preview-authentication'),hasAuth=!!(CONFIG_BOUTIQUE.redacteur||CONFIG_BOUTIQUE.cachet||CONFIG_BOUTIQUE.signature);if(authFooter)authFooter.classList.toggle('hidden',!(hasAuth||actif));
            if(!actif){wrap.classList.add('hidden');img.removeAttribute('src');return;}
            try{if(typeof QRCodeOffline!=='function')throw new Error('Moteur QR indisponible');
                const qr=new QRCodeOffline(0,1);
                const texteQR=JSON.stringify(donneesQRDocument()); const texteUTF8=unescape(encodeURIComponent(texteQR)); qr.addData(texteUTF8);qr.make();
                const n=qr.getModuleCount(),cell=4,margin=4,size=(n+margin*2)*cell,canvas=document.createElement('canvas');canvas.width=size;canvas.height=size;
                // QR compact et proportionné à la densité des données : il ne réserve plus une grande zone en bas du PDF.
                const tailleQR=texteUTF8.length>900?72:(texteUTF8.length>500?68:64);img.style.width=tailleQR+'px';img.style.height=tailleQR+'px';
                const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,size,size);ctx.fillStyle='#000';
                for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(qr.isDark(r,c))ctx.fillRect((c+margin)*cell,(r+margin)*cell,cell,cell);
                img.src=canvas.toDataURL('image/png');wrap.classList.remove('hidden');
            }catch(e){console.error('Génération QR impossible',e);wrap.classList.add('hidden');}
        }
        function actualiserGarantieApercu(){const v=document.getElementById('facture-garantie')?.value.trim()||'';const w=document.getElementById('preview-warranty');const t=document.getElementById('preview-warranty-text');if(w&&t){t.textContent=v;w.classList.toggle('hidden',!v||modeDocument==='devis');}}

        function synchroniserApercuDocument() {
            const devis = modeDocument === 'devis';
            const champClient = document.getElementById('client-name');
            const apercuClient = document.getElementById('preview-client');
            if (champClient && apercuClient) {
                apercuClient.textContent = champClient.value.trim() || 'Comptant / Client de passage';
            }
            const champNumero = document.getElementById(devis ? 'quote-number-input' : 'invoice-number-input');
            const numero = (champNumero?.value || '').trim() || (devis ? getFormattedQuoteNumber(numeroDevisActuel) : getFormattedInvoiceNumber(numeroFactureActuel));
            const tag = document.getElementById('preview-invoice-tag');
            if (tag) tag.textContent = (devis ? 'DEVIS ' : 'FACTURE ') + numero;
            actualiserNoteApercu(); actualiserCodeQR(); actualiserGarantieApercu();
        }

        // Actualisation de secours : resynchronise les champs, l’aperçu et les totaux
        // sans effacer les données saisies ni modifier les articles.
        function actualiserToutLeDocument() {
            const bouton = document.getElementById('refresh-all-preview-btn');
            const statut = document.getElementById('refresh-all-preview-status');
            const erreurs = [];
            const essayer = (nom, action) => {
                try { action(); } catch (e) { erreurs.push(nom + ': ' + (e?.message || e)); console.error('Actualisation — ' + nom, e); }
            };

            // 1) Synchronisation directe des champs : elle ne dépend pas des fonctions de calcul.
            essayer('client', () => {
                const champ = document.getElementById('client-name');
                const cible = document.getElementById('preview-client');
                if (champ && cible) cible.textContent = champ.value.trim() || 'Comptant / Client de passage';
            });
            essayer('numéro', () => {
                const devis = modeDocument === 'devis';
                const champ = document.getElementById(devis ? 'quote-number-input' : 'invoice-number-input');
                const numero = (champ?.value || '').trim() || (devis ? getFormattedQuoteNumber(numeroDevisActuel) : getFormattedInvoiceNumber(numeroFactureActuel));
                const cible = document.getElementById('preview-invoice-tag');
                if (cible) cible.textContent = (devis ? 'DEVIS ' : 'FACTURE ') + numero;
            });
            essayer('note et conditions', () => actualiserNoteApercu());
            essayer('entête boutique', () => { if (typeof actualiserEnteteEntreprise === 'function') actualiserEnteteEntreprise(); });
            essayer('libellé du total', () => { if (typeof actualiserLibelleTotal === 'function') actualiserLibelleTotal(); });
            essayer('statut de paiement', () => {
                const champ = document.getElementById('statut-select');
                const badge = document.getElementById('preview-badge-statut');
                if (champ && badge && modeDocument !== 'devis') {
                    badge.textContent = champ.value;
                    badge.className = 'text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ' +
                        (champ.value === 'PAYÉ' ? 'bg-emerald-100 text-emerald-700' : champ.value === 'CRÉDIT' ? 'bg-amber-100 text-amber-700' : 'bg-slate-200 text-slate-700');
                    badge.classList.remove('hidden');
                } else if (badge) badge.classList.toggle('hidden', modeDocument === 'devis');
            });
            // 2) Les calculs sont isolés : une erreur ne bloque pas les champs déjà synchronisés.
            essayer('TVA', () => { if (typeof mettreAJourTVA === 'function') mettreAJourTVA(); });
            essayer('déduction', () => { if (typeof mettreAJourDeduction === 'function') mettreAJourDeduction(); });
            essayer('panier et totaux', () => { if (typeof afficherPanier === 'function') afficherPanier(); });
            // Certaines fonctions de calcul peuvent réécrire des éléments : on réapplique les champs ensuite.
            essayer('synchronisation finale', () => {
                const devis = modeDocument === 'devis';
                const client = document.getElementById('client-name');
                const apercuClient = document.getElementById('preview-client');
                if (client && apercuClient) apercuClient.textContent = client.value.trim() || 'Comptant / Client de passage';
                const champNumero = document.getElementById(devis ? 'quote-number-input' : 'invoice-number-input');
                const numero = (champNumero?.value || '').trim() || (devis ? getFormattedQuoteNumber(numeroDevisActuel) : getFormattedInvoiceNumber(numeroFactureActuel));
                const tag = document.getElementById('preview-invoice-tag');
                if (tag) tag.textContent = (devis ? 'DEVIS ' : 'FACTURE ') + numero;
                actualiserNoteApercu(); actualiserCodeQR(); actualiserGarantieApercu();
            });

            if (statut) statut.textContent = erreurs.length
                ? '⚠️ Aperçu synchronisé, mais certaines opérations secondaires ont échoué.'
                : '✅ Tous les champs et l’aperçu sont synchronisés.';
            if (bouton) {
                const ancienTexte = bouton.innerHTML;
                bouton.disabled = true;
                bouton.innerHTML = erreurs.length ? '⚠️ Synchronisation effectuée' : '✅ Aperçu synchronisé';
                setTimeout(() => { bouton.disabled = false; bouton.innerHTML = ancienTexte; }, 1400);
            }
        }

        // Initialisation des données boutique
        actualiserEnteteEntreprise();

        // Initialisation du champ numéro
        const formattedNum = getFormattedInvoiceNumber(numeroFactureActuel);
        document.getElementById('invoice-number-input').value = formattedNum;
        document.getElementById('preview-invoice-tag').innerText = "FACTURE " + formattedNum;
        actualiserLibelleTotal();
        actualiserClientApercu();
        synchroniserApercuDocument();

        // Date du jour
        const options = { year: 'numeric', month: '2-digit', day: '2-digit' };
        document.getElementById('preview-date').innerText = dateLisibleDocument(currentDocumentCreatedAt);

        // Liaison nom client
        function actualiserClientApercu() {
            const champ = document.getElementById('client-name');
            const cible = document.getElementById('preview-client');
            if (champ && cible) cible.textContent = champ.value.trim() || 'Comptant / Client de passage';
        }
        ['input', 'change', 'keyup', 'paste'].forEach(evt => document.getElementById('client-name').addEventListener(evt, () => { actualiserClientApercu(); synchroniserApercuDocument(); }));

        // Mise à jour de la note et des conditions visibles sur l'aperçu
        ['input', 'change', 'keyup', 'paste'].forEach(evt => document.getElementById('client-note').addEventListener(evt, actualiserNoteApercu));
        ['devis-validity', 'devis-delivery', 'devis-payment'].forEach(id => {
            document.getElementById(id).addEventListener('input', actualiserNoteApercu);
            document.getElementById(id).addEventListener('change', actualiserNoteApercu);
        });

        function gererChangementDevise(val) {
            if (val === "AUTRE") {
                inputDeviseLibre.classList.remove('hidden');
                inputDeviseLibre.focus();
                deviseActuelle = inputDeviseLibre.value.trim() || "FC";
            } else {
                inputDeviseLibre.classList.add('hidden');
                deviseActuelle = val;
            }
            localStorage.setItem('pe_devise', deviseActuelle);
            afficherPanier();
        }

        function changerDeviseLibre(val) {
            deviseActuelle = val.trim() || "FC";
            localStorage.setItem('pe_devise', deviseActuelle);
            afficherPanier();
        }

        function changerStatut() {
            const statut = document.getElementById('statut-select').value;
            const badge = document.getElementById('preview-badge-statut');
            badge.innerText = statut;

            if (statut === "PAYÉ") {
                badge.className = "text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider bg-emerald-100 text-emerald-700";
            } else if (statut === "CRÉDIT") {
                badge.className = "text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider bg-amber-100 text-amber-700";
            } else {
                badge.className = "text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider bg-slate-200 text-slate-700";
            }
        }

        function mettreAJourNumero(val) {
            const champ = document.getElementById('invoice-number-input');
            const numero = (val || '').trim() || getFormattedInvoiceNumber(numeroFactureActuel);
            document.getElementById('preview-invoice-tag').innerText = 'FACTURE ' + numero;
            if (champ && !champ.value.trim()) { /* le numéro de secours reste visible dans l’aperçu */ }
        }

        // Numéro de devis modifiable manuellement par l'utilisateur.
        function numeroDevisSaisi() {
            const champ = document.getElementById('quote-number-input');
            return (champ.value || '').trim() || getFormattedQuoteNumber(numeroDevisActuel);
        }
        function mettreAJourNumeroDevis(val) {
            const numero = (val || '').trim() || getFormattedQuoteNumber(numeroDevisActuel);
            document.getElementById('preview-invoice-tag').innerText = 'DEVIS ' + numero;
        }
        ['input', 'change', 'keyup'].forEach(evt => {
            document.getElementById('invoice-number-input').addEventListener(evt, e => mettreAJourNumero(e.target.value));
            document.getElementById('quote-number-input').addEventListener(evt, e => mettreAJourNumeroDevis(e.target.value));
        });

        function basculerOptionSupplementaire(type) {
            const form = document.getElementById(type + '-form');
            if (!form) return;
            form.classList.toggle('hidden');
            if (!form.classList.contains('hidden')) document.getElementById(type + '-montant')?.focus();
            afficherPanier();
        }
        function retirerOptionSupplementaire(type) {
            const montant = document.getElementById(type + '-montant');
            if (montant) montant.value = '';
            const form = document.getElementById(type + '-form');
            if (form) form.classList.add('hidden');
            afficherPanier();
        }
        function montantOptionSupplementaire(type) {
            const valeur = Number(document.getElementById(type + '-montant')?.value || 0);
            return Number.isFinite(valeur) && valeur > 0 ? valeur : 0;
        }
        function documentContientUnePrestation() {
            return panier.length > 0 || montantOptionSupplementaire('main-oeuvre') > 0 || montantOptionSupplementaire('deplacement') > 0;
        }

        function ajouterArticle() {
            const nom = document.getElementById('item-name').value.trim();
            const qte = parseFloat(document.getElementById('item-qty').value);
            const prix = parseFloat(document.getElementById('item-price').value);

            if(!nom || isNaN(qte) || isNaN(prix) || qte <= 0 || prix < 0) {
                alert("Veuillez remplir correctement les champs de la désignation.");
                return;
            }

            panier.push({ nom, qte, prix, total: qte * prix });

            document.getElementById('item-name').value = '';
            document.getElementById('item-qty').value = '1';
            document.getElementById('item-price').value = '';

            afficherPanier();
        }

        function supprimerArticle(index) {
            panier.splice(index, 1);
            afficherPanier();
        }

        function calculerMontants() {
            const sousTotal = panier.reduce((somme, item) => somme + (Number(item.qte) * Number(item.prix)), 0);
            const mainOeuvre = montantOptionSupplementaire('main-oeuvre');
            const deplacement = montantOptionSupplementaire('deplacement');
            const baseComplete = sousTotal + mainOeuvre + deplacement;

            const tvaActive = !!document.getElementById('tva-active')?.checked;
            let taux = Number(document.getElementById('tva-taux')?.value || 0);
            if (!Number.isFinite(taux) || taux < 0) taux = 0;
            taux = Math.min(taux, 100);
            const deductionActive = !!document.getElementById('deduction-active')?.checked;
            let tauxDeduction = Number(document.getElementById('deduction-taux')?.value || 0);
            if (!Number.isFinite(tauxDeduction) || tauxDeduction < 0) tauxDeduction = 0;
            tauxDeduction = Math.min(tauxDeduction, 100);
            const deductionBaseType = document.getElementById('deduction-base')?.value || 'complet';
            const baseDeduction = deductionBaseType === 'articles' ? sousTotal : baseComplete;
            const montantDeduction = deductionActive ? baseDeduction * tauxDeduction / 100 : 0;

            // La remise est appliquée avant la TVA. Si elle porte sur l'ensemble,
            // elle est répartie proportionnellement sur les bases sélectionnables.
            const tvaBaseType = document.getElementById('tva-base')?.value || 'complet';
            const baseTVABrute = tvaBaseType === 'articles' ? sousTotal : baseComplete;
            const remiseImputeeSurBaseTVA = deductionBaseType === 'articles'
                ? (tvaBaseType === 'articles' ? montantDeduction : montantDeduction)
                : (baseComplete > 0 ? montantDeduction * (baseTVABrute / baseComplete) : 0);
            const baseTVA = Math.max(0, baseTVABrute - Math.min(baseTVABrute, remiseImputeeSurBaseTVA));
            const montantTVA = tvaActive ? baseTVA * taux / 100 : 0;

            const total = Math.max(0, baseComplete - montantDeduction + montantTVA);
            let acompteTaux = Number(document.getElementById('acompte-taux')?.value || 0);
            if (!Number.isFinite(acompteTaux) || acompteTaux < 0) acompteTaux = 0;
            acompteTaux = Math.min(acompteTaux, 100);
            const acomptePrevu = total * acompteTaux / 100;
            let acomptePaye = Number(document.getElementById('acompte-paye')?.value || 0);
            if (!Number.isFinite(acomptePaye) || acomptePaye < 0) acomptePaye = 0;
            acomptePaye = Math.min(acomptePaye, total);
            const solde = Math.max(0, total - acomptePaye);
            return { sousTotal, mainOeuvre, deplacement, baseComplete, tvaActive, taux, tvaBaseType, baseTVA, montantTVA, deductionActive, tauxDeduction, deductionBaseType, baseDeduction, montantDeduction, total, acompteTaux, acomptePrevu, acomptePaye, solde };
        }

        function actualiserLibelleTotal() {
            const tvaActive = !!document.getElementById('tva-active')?.checked;
            const label = document.getElementById('total-label');
            if (label) label.textContent = tvaActive ? 'Total TTC :' : 'Total général :';
        }

        function mettreAJourTVA() {
            actualiserLibelleTotal();
            const active = document.getElementById('tva-active').checked;
            document.getElementById('tva-options').classList.toggle('hidden', !active);
            document.getElementById('subtotal-row').classList.toggle('hidden', !(active || document.getElementById('deduction-active').checked));
            document.getElementById('tva-row').classList.toggle('hidden', !active);
            actualiserLibelleTotal();
            afficherPanier();
        }

        function mettreAJourDeduction(){const active=document.getElementById('deduction-active').checked;document.getElementById('deduction-options').classList.toggle('hidden',!active);document.getElementById('deduction-row').classList.toggle('hidden',!active);document.getElementById('subtotal-row').classList.toggle('hidden',!(active||document.getElementById('tva-active').checked));afficherPanier();}

        function afficherPanier() {
            const destination = document.getElementById('cart-items');
            destination.innerHTML = '';

            if (panier.length === 0) {
                destination.innerHTML = `<tr><td colspan="5" class="text-center py-6 text-slate-400 italic">Aucune désignation ajoutée</td></tr>`;
            }

            panier.forEach((item, index) => {
                const totalLigne = Number(item.qte) * Number(item.prix);
                item.total = totalLigne;
                destination.innerHTML += `
                    <tr class="hover:bg-slate-50">
                        <td class="py-2 pr-2 text-slate-800 font-medium">${item.nom}</td>
                        <td class="py-2 px-1 text-center text-slate-600">${item.qte}</td>
                        <td class="py-2 px-1 text-right text-slate-600">${Number(item.prix).toLocaleString()}</td>
                        <td class="py-2 pl-2 text-right font-semibold text-slate-800">${totalLigne.toLocaleString()} ${deviseActuelle}</td>
                        <td class="py-2 text-center no-print">
                            <button onclick="supprimerArticle(${index})" class="text-red-500 font-bold px-1" aria-label="Supprimer ${String(item.nom).replace(/"/g, '&quot;')}">×</button>
                        </td>
                    </tr>
                `;
            });

            const montants = calculerMontants();
            const afficherSupplement = (type, montant) => {
                const row = document.getElementById(type + '-preview-row');
                const nom = document.getElementById(type + '-nom')?.value.trim() || (type === 'main-oeuvre' ? 'Main-d’œuvre' : 'Frais de déplacement');
                const label = document.getElementById(type + '-preview-label');
                const total = document.getElementById(type + '-preview-total');
                if (label) label.textContent = nom + ' :';
                if (total) total.textContent = montant.toLocaleString(undefined, {maximumFractionDigits: 2}) + ' ' + deviseActuelle;
                if (row) row.classList.toggle('hidden', montant <= 0);
            };
            afficherSupplement('main-oeuvre', montants.mainOeuvre);
            afficherSupplement('deplacement', montants.deplacement);
            document.getElementById('cart-subtotal').innerText = montants.sousTotal.toLocaleString(undefined, {maximumFractionDigits: 2}) + ' ' + deviseActuelle;
            const totalHtRow = document.getElementById('total-ht-row');
            const totalHt = document.getElementById('cart-total-ht');
            if (totalHt) totalHt.innerText = montants.baseComplete.toLocaleString(undefined, {maximumFractionDigits: 2}) + ' ' + deviseActuelle;
            if (totalHtRow) totalHtRow.classList.toggle('hidden', !(panier.length > 0 || montants.mainOeuvre > 0 || montants.deplacement > 0));
            // Le sous-total des lignes reste distinct, mais devient visible dès qu'un
            // total HT détaillé est présenté, même sans TVA ni remise.
            const subtotalRow = document.getElementById('subtotal-row');
            if (subtotalRow) subtotalRow.classList.toggle('hidden', !(panier.length > 0 || montants.tvaActive || montants.deductionActive));
            document.getElementById('tva-label').innerText = `TVA (${montants.taux} %) :`;
            document.getElementById('cart-tva').innerText = montants.montantTVA.toLocaleString(undefined, {maximumFractionDigits: 2}) + ' ' + deviseActuelle;
            const libelleDeduction=document.getElementById('deduction-nom').value.trim()||'Déduction'; document.getElementById('deduction-label').innerText=`${libelleDeduction} (${montants.tauxDeduction} %) :`;
            document.getElementById('cart-deduction').innerText='− '+montants.montantDeduction.toLocaleString(undefined,{maximumFractionDigits:2})+' '+deviseActuelle;
            document.getElementById('deduction-row').classList.toggle('hidden',!montants.deductionActive);
            document.getElementById('cart-total').innerText = montants.total.toLocaleString(undefined, {maximumFractionDigits: 2}) + ' ' + deviseActuelle;
            const fmt = n => n.toLocaleString(undefined, {maximumFractionDigits: 2}) + ' ' + deviseActuelle;
            const prevuRow=document.getElementById('acompte-prevu-row'), payeRow=document.getElementById('acompte-paye-row'), soldeRow=document.getElementById('solde-row');
            if(prevuRow){prevuRow.classList.toggle('hidden',montants.acompteTaux<=0);document.getElementById('cart-acompte-prevu').textContent=fmt(montants.acomptePrevu)+' ('+montants.acompteTaux+' %)';}
            if(payeRow){payeRow.classList.toggle('hidden',montants.acomptePaye<=0);document.getElementById('cart-acompte-paye').textContent='− '+fmt(montants.acomptePaye);}
            if(soldeRow){soldeRow.classList.toggle('hidden',montants.acompteTaux<=0&&montants.acomptePaye<=0);document.getElementById('cart-solde').textContent=fmt(montants.solde);}
            if(typeof actualiserCodeQR==='function')actualiserCodeQR();
        }

        // Prépare une capture PDF indépendante de la largeur de l'écran.
        // La surface capturée correspond à la largeur complète d'une page A4.
        // Le padding intérieur symétrique assure la marge visuelle et le centrage.
        async function creerBlobDocumentPDF(apercu, nomFichier) {
            const clone = apercu.cloneNode(true);
            const noteOriginale = document.getElementById('preview-note-text');
            const noteClone = clone.querySelector('#preview-note-text');
            const noteContainerClone = clone.querySelector('#preview-note-container');
            if (noteClone && noteOriginale) {
                noteClone.textContent = noteOriginale.textContent;
                noteClone.style.whiteSpace = 'pre-line';
                noteClone.style.lineHeight = '1.6';
            }
            if (noteContainerClone) noteContainerClone.classList.toggle('hidden', !noteClone || !noteClone.textContent.trim());
            clone.querySelectorAll('.no-print').forEach(el => el.remove());

            // Le bloc de clôture (rédacteur / signature / cachet / QR) est
            // extrait du contenu et repositionné au bas de la DERNIÈRE page.
            // Un espace calculé est inséré avant lui après mesure réelle du contenu.
            let piedDocument = clone.querySelector('#preview-authentication');
            if (!piedDocument) {
                const merciRecu = clone.querySelector('#receipt-preview-thanks');
                piedDocument = merciRecu?.parentElement?.parentElement || null;
            }
            let espaceAvantPied = null;
            if (piedDocument) {
                piedDocument.classList.add('pdf-document-footer');
                piedDocument.style.cssText += ';display:flex!important;flex:0 0 auto!important;flex-wrap:nowrap!important;align-items:flex-end!important;justify-content:space-between!important;gap:12px!important;margin-top:0!important;padding-top:12px!important;break-inside:avoid!important;page-break-inside:avoid!important;';
                espaceAvantPied = document.createElement('div');
                espaceAvantPied.className = 'pdf-footer-spacer';
                espaceAvantPied.setAttribute('aria-hidden', 'true');
                espaceAvantPied.style.cssText = 'display:block!important;flex:0 0 auto!important;width:100%!important;height:0!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;';
                clone.appendChild(espaceAvantPied);
                clone.appendChild(piedDocument);
            }

            // Les champs HTML ne conservent pas toujours leur valeur courante avec cloneNode.
            const originaux = apercu.querySelectorAll('input, textarea, select');
            const copies = clone.querySelectorAll('input, textarea, select');
            originaux.forEach((el, i) => {
                if (!copies[i]) return;
                if (el.type === 'checkbox' || el.type === 'radio') copies[i].checked = el.checked;
                else copies[i].value = el.value;
                if (el.tagName === 'TEXTAREA') copies[i].textContent = el.value;
            });

            // Largeur complète d'une page A4 à 96 dpi (210 mm ≈ 794 px).
            // On capture la page entière sans marge PDF externe : cela évite
            // le double calcul largeur/marges qui pouvait décaler le contenu.
            const largeurCapture = 794;
            const zone = document.createElement('div');
            zone.setAttribute('aria-hidden', 'true');
            zone.style.cssText = `position:fixed!important;left:0!important;top:0!important;width:${largeurCapture}px!important;min-width:${largeurCapture}px!important;max-width:${largeurCapture}px!important;height:auto!important;min-height:0!important;overflow:visible!important;background:#fff!important;z-index:2147483647!important;pointer-events:none!important;transform:none!important;direction:ltr!important;`;
            // A4 à 96 dpi : 794 × 1123 px. Le padding de 32 px représente
            // les marges intérieures. La hauteur reste automatique pour les
            // documents multipages ; le pied sera calé après mesure ci-dessous.
            clone.style.cssText += `;display:flex!important;flex-direction:column!important;justify-content:flex-start!important;box-sizing:border-box!important;width:${largeurCapture}px!important;min-width:${largeurCapture}px!important;max-width:${largeurCapture}px!important;height:auto!important;min-height:0!important;padding:32px!important;margin:0!important;border:0;border-radius:0;box-shadow:none;background:#fff;position:relative;left:auto;top:auto;right:auto;transform:none;overflow:visible;visibility:visible;opacity:1;`;
            // Le contenu principal peut grandir sans pousser le pied par-dessus lui.
            Array.from(clone.children).forEach(el => {
                if (el !== piedDocument) el.style.flex = '0 0 auto';
            });
            clone.querySelectorAll('.overflow-x-auto').forEach(el => {
                el.style.overflow = 'visible';
                el.style.maxWidth = 'none';
            });
            clone.style.textAlign = 'left';
            clone.style.alignItems = 'stretch';
            zone.appendChild(clone);
            document.body.appendChild(zone);

            try {
                if (document.fonts && document.fonts.ready) await document.fonts.ready;
                const images = Array.from(clone.querySelectorAll('img'));
                await Promise.all(images.map(img => {
                    if (img.complete) return Promise.resolve();
                    return new Promise(resolve => { img.onload = resolve; img.onerror = resolve; });
                }));

                // Place le bloc en bas de la dernière page, pas simplement à la
                // suite du texte. Si le contenu remplit déjà la page, le calcul
                // bascule automatiquement le bloc sur la page suivante.
                if (piedDocument && espaceAvantPied) {
                    const hauteurPageA4 = 1123;
                    const margeBasse = 32;
                    // Petite réserve anti-débordement : html2pdf/html2canvas peut
                    // arrondir la hauteur de quelques pixels et créer une page blanche.
                    const securitePagination = 24;
                    const hautClone = clone.getBoundingClientRect().top;
                    const hautPied = piedDocument.getBoundingClientRect().top;
                    const finContenu = Math.max(0, hautPied - hautClone);
                    const hauteurPied = piedDocument.getBoundingClientRect().height;
                    const hauteurNecessaire = finContenu + hauteurPied + margeBasse;
                    const nombrePages = Math.max(1, Math.ceil((hauteurNecessaire - 1) / hauteurPageA4));
                    const basCible = nombrePages * hauteurPageA4 - margeBasse - securitePagination;
                    const hauteurEspace = Math.max(0, basCible - (finContenu + hauteurPied));
                    espaceAvantPied.style.height = `${hauteurEspace}px`;
                    espaceAvantPied.style.minHeight = `${hauteurEspace}px`;
                }
                const options = {
                    // La capture fait déjà exactement la largeur A4 (210 mm).
                    // Pas de marges externes ici : les 32 px de padding du clone
                    // créent des marges égales à gauche et à droite dans le PDF.
                    margin: 0,
                    filename: nomFichier,
                    image: { type: 'jpeg', quality: 0.98 },
                    html2canvas: {
                        scale: 2,
                        useCORS: true,
                        backgroundColor: '#ffffff',
                        scrollX: 0,
                        scrollY: 0,
                        x: 0,
                        y: 0,
                        width: largeurCapture,
                        windowWidth: largeurCapture,
                        logging: false,
                        letterRendering: true
                    },
                    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait', compress: true },
                    // Évite les sauts CSS hérités du navigateur dans le clone.
                    pagebreak: { mode: ['css'], avoid: ['tr', '.pdf-document-footer'] }
                };
                const blob = await html2pdf().set(options).from(clone).outputPdf('blob');
                if (!blob || blob.size < 1000) throw new Error('Le PDF généré est vide ou trop petit.');
                return blob;
            } finally {
                zone.remove();
            }
        }

        // ---------------- Module des reçus ----------------
        let numeroRecuActuel = Number(localStorage.getItem('pe_receipt_num') || 1);
        let recuSourceCourante = null;
        let recuEnEditionId = null;
        const cleRecus = 'pe_recus';
        const langueRecu = () => localStorage.getItem('pesa_bilan_language_v1') === 'en' ? 'en' : 'fr';
        function numeroRecu(){ return 'REC-' + String(numeroRecuActuel).padStart(4,'0'); }
        function valeurRecu(id){ return document.getElementById(id)?.value?.trim() || ''; }
        function formatMontantRecu(v,dev){ const n=Number(v); return (Number.isFinite(n)?n:0).toLocaleString(langueRecu()==='en'?'en-US':'fr-FR',{maximumFractionDigits:2})+' '+(dev||'CDF'); }
        const unitesFR=['zéro','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize'];
        function moinsCent(n,lang){
            if(lang==='en'){
                const u=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'],t=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
                if(n<20)return u[n]; if(n<100)return t[Math.floor(n/10)]+(n%10?'-'+u[n%10]:''); return u[Math.floor(n/100)]+' hundred'+(n%100?' '+moinsCent(n%100,lang):'');
            }
            if(n<=16)return unitesFR[n]; if(n<20)return 'dix-'+unitesFR[n-10];
            const dizaines=['','','vingt','trente','quarante','cinquante','soixante'];
            if(n<70){const d=Math.floor(n/10),u=n%10;return dizaines[d]+(u===1?' et un':u?' '+unitesFR[u]:'');}
            if(n<80)return 'soixante-'+(n===71?'et onze':moinsCent(n-60,lang));
            if(n<100)return 'quatre-vingt'+(n===80?'s':'-'+moinsCent(n-80,lang));
            const c=Math.floor(n/100),r=n%100;return (c===1?'cent':unitesFR[c]+' cent')+(c>1&&r===0?'s':'')+(r?' '+moinsCent(r,lang):'');
        }
        function nombreEnLettres(n,lang){
            if(!Number.isFinite(n)||n<0||n>999999999999)return '';
            n=Math.floor(n); if(n<100)return moinsCent(n,lang);
            const groupes=[]; const noms=lang==='en'?['','thousand','million','billion']:['','mille','million','milliard'];
            let i=0; while(n>0){const g=n%1000;if(g){let txt;if(lang==='en'){txt=moinsCent(g,lang);}else if(g===1&&i===1){txt='mille';}else{txt=moinsCent(g,lang);}
                if(i>0&&!(lang==='fr'&&g===1&&i===1)){if(lang==='fr'&&i>=2&&g>1)txt+=' '+(i===2?'millions':'milliards');else txt+=' '+noms[i];}
                groupes.unshift(txt);}n=Math.floor(n/1000);i++;}
            return groupes.join(lang==='fr'?' ':' ').replace(/\s+/g,' ').trim();
        }
        function montantEnLettresRecu(v,dev){
            const lang=langueRecu(),n=Number(v); if(!Number.isFinite(n)||n<0)return '';
            const entier=Math.floor(n),centimes=Math.round((n-entier)*100),code=String(dev||'CDF').trim().toUpperCase();
            const noms={CDF:lang==='en'?'Congolese francs':'francs congolais',USD:lang==='en'?'US dollars':'dollars américains',EUR:lang==='en'?'euros':'euros',GBP:lang==='en'?'pounds sterling':'livres sterling',XAF:lang==='en'?'Central African CFA francs':'francs CFA d’Afrique centrale',XOF:lang==='en'?'West African CFA francs':'francs CFA d’Afrique de l’Ouest',CAD:lang==='en'?'Canadian dollars':'dollars canadiens',CHF:lang==='en'?'Swiss francs':'francs suisses',ZAR:lang==='en'?'South African rand':'rands sud-africains',NGN:lang==='en'?'Nigerian naira':'nairas nigérians',KES:lang==='en'?'Kenyan shillings':'shillings kényans'};
            const nomBase=noms[code]||code;const singuliers={CDF:lang==='en'?'Congolese franc':'franc congolais',USD:lang==='en'?'US dollar':'dollar américain',EUR:'euro',GBP:lang==='en'?'pound sterling':'livre sterling',XAF:lang==='en'?'Central African CFA franc':'franc CFA d’Afrique centrale',XOF:lang==='en'?'West African CFA franc':'franc CFA d’Afrique de l’Ouest',CAD:lang==='en'?'Canadian dollar':'dollar canadien',CHF:lang==='en'?'Swiss franc':'franc suisse',ZAR:lang==='en'?'South African rand':'rand sud-africain',NGN:lang==='en'?'Nigerian naira':'naira nigérian',KES:lang==='en'?'Kenyan shilling':'shilling kényan'};const nom=entier===1?(singuliers[code]||nomBase):nomBase; let phrase=nombreEnLettres(entier,lang)+(lang==='fr'&&entier>=1000000?(code==='EUR'?" d'":' de '):' ')+nom;
            if(centimes){const petiteUnite=['USD','EUR','GBP','CAD'].includes(code)?(lang==='en'?'cents':'centimes'):'centimes';phrase+=lang==='en'?' and '+nombreEnLettres(centimes,lang)+' '+( ['USD','EUR','GBP','CAD'].includes(code)?'cents':'centimes'):' et '+nombreEnLettres(centimes,lang)+' '+petiteUnite;}
            return phrase.charAt(0).toUpperCase()+phrase.slice(1)+'.';
        }
        function soldeFacturePourRecu(f,exclureId){ if(!f)return 0; const deja=JSON.parse(localStorage.getItem(cleRecus)||'[]').filter(r=>String(r.factureId)===String(f.id)&&String(r.id)!==String(exclureId||'' )).reduce((n,r)=>n+Number(r.montant||0),0); return Math.max(0,Number(f.total||0)-deja); }
        function initialiserModuleRecus(){
            const select=document.getElementById('receipt-invoice-select');
            if(select){const old=select.value;const fs=JSON.parse(localStorage.getItem('pe_factures')||'[]');select.innerHTML='<option value="">'+(langueRecu()==='en'?'Choose an invoice…':'Choisir une facture…')+'</option>'+fs.map(f=>`<option value="${String(f.id)}">${echapperHTML(f.numero||'Facture')} — ${echapperHTML(f.client||'Client')} — ${formatMontantRecu(f.total||0,f.devise||'CDF')}</option>`).join('');if(old)select.value=old;}
            if(!valeurRecu('receipt-number'))document.getElementById('receipt-number').value=numeroRecu();
            if(!valeurRecu('receipt-date'))document.getElementById('receipt-date').value=new Date().toISOString().slice(0,10);
            if(!valeurRecu('receipt-currency'))document.getElementById('receipt-currency').value=deviseActuelle||'CDF';
            const author=document.getElementById('receipt-author');if(author&&!author.value)author.value=CONFIG_BOUTIQUE.redacteur||'';const thanks=document.getElementById('receipt-thanks');if(thanks&&(!thanks.value||thanks.value==='Merci pour votre confiance.'||thanks.value==='Thank you for your trust.'))thanks.value=langueRecu()==='en'?'Thank you for your trust.':'Merci pour votre confiance.';
            actualiserApercuRecu();afficherHistoriqueRecus();
        }
        function chargerFacturePourRecu(){
            const id=document.getElementById('receipt-invoice-select').value;const f=JSON.parse(localStorage.getItem('pe_factures')||'[]').find(x=>String(x.id)===String(id));recuSourceCourante=f||null;
            if(f){document.getElementById('receipt-client').value=f.client||'';if(!recuEnEditionId)document.getElementById('receipt-reason').value=(langueRecu()==='en'?'Payment received for invoice ':'Paiement reçu pour la facture ')+(f.numero||'')+(f.note?' — '+f.note:'');document.getElementById('receipt-currency').value=f.devise||'CDF';document.getElementById('receipt-balance').value=formatMontantRecu(Math.max(0,soldeFacturePourRecu(f,recuEnEditionId)-Number(valeurRecu('receipt-amount'))),f.devise||'CDF');document.getElementById('receipt-balance-wrap').classList.remove('hidden');}
            actualiserApercuRecu();
        }
        function actualiserApercuRecu(){
            const en=langueRecu()==='en',set=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v||'';};
            set('receipt-preview-title',en?'RECEIPT':'REÇU');set('receipt-preview-company',CONFIG_BOUTIQUE.nom||'');set('receipt-preview-contact',[CONFIG_BOUTIQUE.adresse,CONFIG_BOUTIQUE.telephone,CONFIG_BOUTIQUE.email].filter(Boolean).join('\n'));
            const logo=document.getElementById('receipt-preview-logo');logo.src=CONFIG_BOUTIQUE.logoBase64||'';logo.classList.toggle('hidden',!CONFIG_BOUTIQUE.logoBase64);
            set('receipt-preview-number',valeurRecu('receipt-number'));set('receipt-preview-date',valeurRecu('receipt-date')?new Date(valeurRecu('receipt-date')+'T00:00:00').toLocaleDateString(en?'en-GB':'fr-FR'):'' );
            set('receipt-preview-client',valeurRecu('receipt-client')||(en?'Customer':'Client'));set('receipt-preview-amount',formatMontantRecu(valeurRecu('receipt-amount'),valeurRecu('receipt-currency')||'CDF'));
            set('receipt-preview-amount-words',montantEnLettresRecu(Number(valeurRecu('receipt-amount')),valeurRecu('receipt-currency')||'CDF'));
            set('receipt-preview-reason',valeurRecu('receipt-reason'));set('receipt-preview-method',valeurRecu('receipt-method'));
            set('receipt-label-client',en?'Received from:':'Reçu de :');set('receipt-label-amount',en?'The sum of:':'La somme de :');set('receipt-label-reason',en?'Payment reason':'Motif du paiement');set('receipt-label-method',en?'Payment method:':'Mode de paiement :');set('receipt-label-balance',en?'Remaining balance:':'Solde restant :');set('receipt-preview-author-label',en?'Prepared by:':'Établi par :');set('receipt-preview-qr-label',en?'Receipt information':'Informations du reçu');set('receipt-preview-sign-label',en?'Signature / Stamp':'Signature / Cachet');
            const balanceLine=document.getElementById('receipt-preview-balance-line'),showBalance=document.getElementById('receipt-source').value==='facture'&&!!recuSourceCourante;balanceLine.classList.toggle('hidden',!showBalance);set('receipt-preview-balance',valeurRecu('receipt-balance'));
            const thanks=valeurRecu('receipt-thanks')||(en?'Thank you for your trust.':'Merci pour votre confiance.');set('receipt-preview-thanks',thanks);const author=valeurRecu('receipt-author')||CONFIG_BOUTIQUE.redacteur||'';set('receipt-preview-author',author);document.getElementById('receipt-preview-author-wrap').classList.toggle('hidden',!author);
            for(const [key,id] of [['signature','receipt-preview-signature'],['cachet','receipt-preview-stamp']]){const im=document.getElementById(id);im.src=CONFIG_BOUTIQUE[key]||'';im.classList.toggle('hidden',!CONFIG_BOUTIQUE[key]);}
            const qrWrap=document.getElementById('receipt-preview-qr-wrap'),qrImg=document.getElementById('receipt-preview-qr');
            if(CONFIG_BOUTIQUE.qrRecus===true&&typeof QRCodeOffline==='function'){try{const q=new QRCodeOffline(0,1);const payloadRecu=JSON.stringify({type:'REÇU',entreprise:CONFIG_BOUTIQUE.nom||'',numero:valeurRecu('receipt-number'),client:valeurRecu('receipt-client'),date:valeurRecu('receipt-date'),montant:valeurRecu('receipt-amount'),devise:valeurRecu('receipt-currency'),motif:valeurRecu('receipt-reason'),mode_paiement:valeurRecu('receipt-method')});q.addData(unescape(encodeURIComponent(payloadRecu)));q.make();const n=q.getModuleCount(),c=3,m=4,cv=document.createElement('canvas');qrImg.style.width=(payloadRecu.length>500?'64px':'60px');qrImg.style.height=qrImg.style.width;cv.width=cv.height=(n+m*2)*c;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);x.fillStyle='#000';for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))x.fillRect((k+m)*c,(r+m)*c,c,c);qrImg.src=cv.toDataURL('image/png');qrWrap.classList.remove('hidden');}catch(e){qrWrap.classList.add('hidden');}}else qrWrap.classList.add('hidden');
        }
        function afficherHistoriqueRecus(){const z=document.getElementById('receipt-history');if(z)z.innerHTML='';}
        function donneesRecu(){const montant=Number(valeurRecu('receipt-amount'));if(!valeurRecu('receipt-client')||!valeurRecu('receipt-reason')||!Number.isFinite(montant)||montant<=0){alert(langueRecu()==='en'?'Enter the customer, payment reason and an amount greater than zero.':'Renseignez le client, le motif et un montant reçu supérieur à zéro.');return null;}return {id:recuEnEditionId||Date.now(),numero:valeurRecu('receipt-number')||numeroRecu(),date:valeurRecu('receipt-date'),client:valeurRecu('receipt-client'),motif:valeurRecu('receipt-reason'),montant,devise:valeurRecu('receipt-currency')||'CDF',montantAffiche:formatMontantRecu(montant,valeurRecu('receipt-currency')||'CDF'),mode:valeurRecu('receipt-method'),factureId:recuSourceCourante?.id||null,solde:recuSourceCourante?Math.max(0,soldeFacturePourRecu(recuSourceCourante,recuEnEditionId)-montant):null,remerciement:valeurRecu('receipt-thanks'),redacteur:valeurRecu('receipt-author')||CONFIG_BOUTIQUE.redacteur||''};}
        function chargerRecuHistorique(id){const r=JSON.parse(localStorage.getItem(cleRecus)||'[]').find(x=>String(x.id)===String(id));if(!r)return;recuEnEditionId=r.id;document.getElementById('receipt-source').value=r.factureId?'facture':'independant';document.getElementById('receipt-invoice-wrap').classList.toggle('hidden',!r.factureId);initialiserModuleRecus();document.getElementById('receipt-number').value=r.numero||'';document.getElementById('receipt-date').value=r.date||'';document.getElementById('receipt-client').value=r.client||'';document.getElementById('receipt-reason').value=r.motif||'';document.getElementById('receipt-amount').value=r.montant||'';document.getElementById('receipt-currency').value=r.devise||'CDF';document.getElementById('receipt-method').value=r.mode||'Espèces';document.getElementById('receipt-thanks').value=r.remerciement||(langueRecu()==='en'?'Thank you for your trust.':'Merci pour votre confiance.');document.getElementById('receipt-author').value=r.redacteur||'';recuSourceCourante=r.factureId?JSON.parse(localStorage.getItem('pe_factures')||'[]').find(f=>String(f.id)===String(r.factureId))||null:null;if(r.factureId){document.getElementById('receipt-invoice-select').value=String(r.factureId);document.getElementById('receipt-balance-wrap').classList.remove('hidden');document.getElementById('receipt-balance').value=formatMontantRecu(Math.max(0,soldeFacturePourRecu(recuSourceCourante,r.id)-Number(r.montant||0)),r.devise);}else document.getElementById('receipt-balance-wrap').classList.add('hidden');fermerHistoriqueDocuments();document.getElementById('receipt-edit-indicator')?.classList.remove('hidden');actualiserApercuRecu();document.getElementById('receipt-workspace').scrollIntoView({behavior:'smooth',block:'start'});}
        window.chargerRecuHistorique=chargerRecuHistorique;
        function ouvrirHistoriqueRecus(){typeHistoriqueOuvert='recu';pageHistoriqueDocuments=0;const modal=document.getElementById('documents-history-modal');document.getElementById('documents-history-title').textContent=langueRecu()==='en'?'My receipts':'Mes reçus';document.getElementById('documents-history-subtitle').textContent=langueRecu()==='en'?'Search and reopen your saved receipts.':'Recherchez et rouvrez vos reçus enregistrés.';document.getElementById('documents-history-search').value='';modal.classList.remove('hidden');document.body.style.overflow='hidden';afficherListeHistoriqueDocuments();setTimeout(()=>document.getElementById('documents-history-search').focus(),80);}
        function enregistrerHistoriqueRecu(d){const list=JSON.parse(localStorage.getItem(cleRecus)||'[]');const idx=list.findIndex(x=>String(x.id)===String(d.id));if(idx>=0)list[idx]=d;else list.unshift(d);localStorage.setItem(cleRecus,JSON.stringify(list));}
        async function genererPDFRecu(partager){
            const d=donneesRecu();if(!d)return;if(recuSourceCourante&&d.montant>soldeFacturePourRecu(recuSourceCourante,recuEnEditionId)){alert(langueRecu()==='en'?'The amount received exceeds the remaining invoice balance.':'Le montant reçu dépasse le solde restant de cette facture.');return;}if(typeof html2pdf==='undefined'){alert(langueRecu()==='en'?'The PDF engine is not loaded yet.':'Le moteur PDF n’est pas chargé. Réessayez après le chargement de la page.');return;}
            actualiserApercuRecu();const name='Recu_'+d.numero.replace(/[^a-zA-Z0-9_-]/g,'_')+'.pdf';
            try{const blob=await creerBlobDocumentPDF(document.getElementById('receipt-preview'),name);if(partager){const file=new File([blob],name,{type:'application/pdf'});if(navigator.canShare&&navigator.canShare({files:[file]})&&navigator.share)await navigator.share({files:[file],title:(langueRecu()==='en'?'Receipt ':'Reçu ')+d.numero,text:langueRecu()==='en'?`Hello ${d.client}, please find receipt ${d.numero} for ${d.montantAffiche}.`:`Bonjour ${d.client}, veuillez trouver votre reçu ${d.numero} de ${d.montantAffiche}.`});else{const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);alert(langueRecu()==='en'?'Direct sharing is unavailable. The receipt PDF was downloaded.':'Le partage direct n’est pas disponible. Le reçu PDF a été téléchargé.');}}else{const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);}
                enregistrerHistoriqueRecu(d);if(!recuEnEditionId){numeroRecuActuel++;localStorage.setItem('pe_receipt_num',String(numeroRecuActuel));document.getElementById('receipt-number').value=numeroRecu();}recuEnEditionId=null;document.getElementById('receipt-edit-indicator')?.classList.add('hidden');enregistrerUtilisationPesa();afficherListeHistoriqueDocuments();alert(partager?(langueRecu()==='en'?'Receipt ready to share.':'Reçu prêt à être partagé.'):(langueRecu()==='en'?'Receipt PDF generated successfully.':'Reçu PDF généré avec succès.'));
            }catch(e){if(e?.name!=='AbortError'){console.error('PDF reçu',e);alert(langueRecu()==='en'?'Unable to generate the receipt. Please try again.':'Impossible de générer le reçu. Réessayez.');}}
        }
        function nouveauRecu(){recuEnEditionId=null;recuSourceCourante=null;document.getElementById('receipt-source').value='independant';document.getElementById('receipt-invoice-wrap').classList.add('hidden');document.getElementById('receipt-balance-wrap').classList.add('hidden');document.getElementById('receipt-invoice-select').value='';['receipt-client','receipt-reason','receipt-amount'].forEach(id=>document.getElementById(id).value='');document.getElementById('receipt-number').value=numeroRecu();document.getElementById('receipt-date').value=new Date().toISOString().slice(0,10);document.getElementById('receipt-currency').value=deviseActuelle||'CDF';document.getElementById('receipt-method').selectedIndex=0;document.getElementById('receipt-thanks').value=langueRecu()==='en'?'Thank you for your trust.':'Merci pour votre confiance.';document.getElementById('receipt-author').value=CONFIG_BOUTIQUE.redacteur||'';document.getElementById('receipt-edit-indicator')?.classList.add('hidden');actualiserApercuRecu();}
        window.nouveauRecu=nouveauRecu;
        window.actualiserApercuRecu=actualiserApercuRecu;
        document.getElementById('receipt-source')?.addEventListener('change',function(){const linked=this.value==='facture';document.getElementById('receipt-invoice-wrap').classList.toggle('hidden',!linked);document.getElementById('receipt-balance-wrap').classList.toggle('hidden',!linked||!recuSourceCourante);recuSourceCourante=null;if(linked)chargerFacturePourRecu();else actualiserApercuRecu();});
        document.getElementById('receipt-invoice-select')?.addEventListener('change',chargerFacturePourRecu);
        ['receipt-number','receipt-date','receipt-client','receipt-reason','receipt-amount','receipt-currency','receipt-method','receipt-thanks','receipt-author'].forEach(id=>document.getElementById(id)?.addEventListener('input',()=>{if(recuSourceCourante){document.getElementById('receipt-balance').value=formatMontantRecu(Math.max(0,soldeFacturePourRecu(recuSourceCourante,recuEnEditionId)-Number(valeurRecu('receipt-amount'))),recuSourceCourante.devise||'CDF');}actualiserApercuRecu();}));
        document.getElementById('open-receipts-history')?.addEventListener('click',ouvrirHistoriqueRecus);document.getElementById('pesa-language-select')?.addEventListener('change',()=>setTimeout(actualiserApercuRecu,0));

        async function telechargerPDFInterne() {
            if (modeDocument === 'recu') return genererPDFRecu(false);
            actualiserCodeQR(); actualiserGarantieApercu();
            mettreAJourTVA();
            if (!documentContientUnePrestation()) {
                alert(modeDocument === 'devis' ? 'Ajoutez au moins une désignation avant de générer le devis !' : "Ajoutez au moins une désignation avant de générer la facture !");
                return;
            }
            if (typeof html2pdf === 'undefined') {
                // Repli universel : Chrome, Safari et navigateurs mobiles peuvent imprimer
                // ou enregistrer en PDF via leur propre interface système.
                const titreOriginal = document.title;
                const champNumero = document.getElementById(modeDocument === 'devis' ? 'quote-number-input' : 'invoice-number-input');
                const numeroSecours = (champNumero?.value || '').trim() || (modeDocument === 'devis' ? getFormattedQuoteNumber(numeroDevisActuel) : getFormattedInvoiceNumber(numeroFactureActuel));
                document.title = (modeDocument === 'devis' ? 'Devis_' : 'Facture_') + numeroSecours;
                window.print();
                document.title = titreOriginal;
                enregistrerUtilisationPesa();
                return;
            }
            const devis = modeDocument === 'devis';
            const numero = devis
                ? (document.getElementById('quote-number-input').value.trim() || numeroDevisSaisi())
                : (document.getElementById('invoice-number-input').value.trim() || getFormattedInvoiceNumber(numeroFactureActuel));
            const client = (document.getElementById('client-name').value.trim() || 'Client').replace(/[^a-zA-Z0-9_-]/g, '_');
            const nomFichier = (devis ? 'Devis_' : 'Facture_') + String(numero).replace(/[^a-zA-Z0-9_-]/g, '_') + '_' + client + '.pdf';
            const apercu = document.getElementById('invoice-preview');
            const badge = document.getElementById('preview-badge-statut');
            const badgeEtaitCache = badge ? badge.classList.contains('hidden') : false;
            if (devis) {
                actualiserNoteApercu();
                if (badge) badge.classList.add('hidden');
            } else if (badge) {
                badge.classList.remove('hidden');
            }
            actualiserNoteApercu();
            let blob;
            try {
                blob = await creerBlobDocumentPDF(apercu, nomFichier);
                let enregistre = false;
                if (window.showSaveFilePicker) {
                    try {
                        const handle = await window.showSaveFilePicker({ suggestedName: nomFichier, types: [{ description: 'Document PDF', accept: { 'application/pdf': ['.pdf'] } }] });
                        const writable = await handle.createWritable();
                        await writable.write(blob);
                        await writable.close();
                        enregistre = true;
                    } catch (err) {
                        if (err && err.name === 'AbortError') return;
                        console.warn('Sélecteur de fichier indisponible, téléchargement classique utilisé.', err);
                    }
                }
                if (!enregistre) {
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = nomFichier;
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                    setTimeout(() => URL.revokeObjectURL(url), 30000);
                }
                enregistrerDocumentHistorique(devis, numero);
                enregistrerUtilisationPesa();
                if (devis) {
                    numeroDevisActuel++;
                    localStorage.setItem('pe_quote_num', numeroDevisActuel);
                    document.getElementById('preview-invoice-tag').innerText = 'DEVIS ' + getFormattedQuoteNumber(numeroDevisActuel);
                    const champ = document.getElementById('quote-number-input');
                    if (champ && !champ.value.trim()) champ.value = getFormattedQuoteNumber(numeroDevisActuel);
                } else {
                    numeroFactureActuel++;
                    localStorage.setItem('pe_invoice_num', numeroFactureActuel);
                    const nouveauNum = getFormattedInvoiceNumber(numeroFactureActuel);
                    document.getElementById('invoice-number-input').value = nouveauNum;
                    document.getElementById('preview-invoice-tag').innerText = 'FACTURE ' + nouveauNum;
                }
                alert(enregistre ? 'PDF enregistré avec succès.' : 'PDF généré et téléchargé. Sur Android, cherchez-le dans le dossier Téléchargements.');
            } catch (err) {
                console.error('Erreur de génération PDF :', err);
                alert("Impossible de générer le PDF. Vérifiez la connexion Internet puis réessayez.");
            } finally {
                if (badge) badge.classList.toggle('hidden', badgeEtaitCache);
            }
        }

        function obtenirResumeEnvoi() {
            const devis = modeDocument === 'devis';
            const numero = devis
                ? (document.getElementById('quote-number-input').value || getFormattedQuoteNumber(numeroDevisActuel))
                : (document.getElementById('invoice-number-input').value || getFormattedInvoiceNumber(numeroFactureActuel));
            const client = document.getElementById('client-name').value.trim() || 'Client';
            const boutique = document.getElementById('preview-shop-name').innerText.trim() || 'Notre entreprise';
            const total = document.getElementById('cart-total').innerText.trim() || 'à confirmer';
            const note = document.getElementById('client-note').value.trim();
            const validite = devis ? document.getElementById('devis-validity').value : '';
            let message = `Bonjour ${client},\n\nVeuillez trouver les informations de notre ${devis ? 'devis' : 'facture'} ${numero} de ${boutique}.\nMontant total : ${total}.`;
            if (devis && validite) message += `\nValidité du devis jusqu’au : ${validite}.`;
            if (!devis) message += `\nStatut : ${document.getElementById('statut-select').value}.`;
            if (note) message += `\n\nNote : ${note}`;
            message += `\n\nLe PDF du document peut être joint à ce message.\nCordialement,\n${boutique}`;
            return { message, numero, devis, client };
        }

        async function partagerPDFInterne() {
            if (modeDocument === 'recu') return genererPDFRecu(true);
            actualiserCodeQR(); actualiserGarantieApercu();
            mettreAJourTVA();
            if (!documentContientUnePrestation()) {
                alert(modeDocument === 'devis' ? 'Ajoutez au moins une désignation avant de partager le devis.' : 'Ajoutez au moins une désignation avant de partager la facture.');
                return;
            }
            if (typeof html2pdf === 'undefined') {
                alert("La fonction de création PDF n'est pas chargée. Vérifiez la connexion Internet puis réessayez, ou utilisez « Générer le PDF ».");
                return;
            }
            const { message, numero, devis } = obtenirResumeEnvoi();
            const nomFichier = (devis ? 'Devis_' : 'Facture_') + String(numero).replace(/[^a-zA-Z0-9_-]/g, '_') + '.pdf';
            const apercu = document.getElementById('invoice-preview');
            actualiserNoteApercu();
            let blob;
            try {
                blob = await creerBlobDocumentPDF(apercu, nomFichier);
                const file = new File([blob], nomFichier, { type: 'application/pdf' });
                if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
                    await navigator.share({ files: [file], title: (devis ? 'Devis ' : 'Facture ') + numero, text: message });
                } else {
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = nomFichier;
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                    setTimeout(() => URL.revokeObjectURL(url), 30000);
                    alert('Ce navigateur ne permet pas le partage direct de fichiers. Le PDF a été téléchargé : ouvrez-le puis utilisez Partager pour l’envoyer sur WhatsApp.');
                }
                // Le compteur avance après une génération réussie ou un partage accepté.
                enregistrerDocumentHistorique(devis, numero);
                enregistrerUtilisationPesa();
                if (devis) {
                    numeroDevisActuel++;
                    localStorage.setItem('pe_quote_num', String(numeroDevisActuel));
                    const suivant = getFormattedQuoteNumber(numeroDevisActuel);
                    document.getElementById('quote-number-input').value = suivant;
                    document.getElementById('preview-invoice-tag').innerText = 'DEVIS ' + suivant;
                } else {
                    numeroFactureActuel++;
                    localStorage.setItem('pe_invoice_num', String(numeroFactureActuel));
                    const suivant = getFormattedInvoiceNumber(numeroFactureActuel);
                    document.getElementById('invoice-number-input').value = suivant;
                    document.getElementById('preview-invoice-tag').innerText = 'FACTURE ' + suivant;
                }
            } catch (err) {
                if (err && err.name !== 'AbortError') {
                    console.error('Erreur de partage PDF :', err);
                    alert("Impossible de préparer le partage du PDF. Réessayez ou utilisez « Générer le PDF ».");
                }
            }
        }

        function lireNombreDepuisTexte(texte) {
            const nettoye = String(texte || '').replace(/[^0-9,.-]/g, '').replace(/,(?=\d{3}(?:\D|$))/g, '').replace(',', '.');
            const n = Number(nettoye); return Number.isFinite(n) ? n : 0;
        }
        function enregistrerDocumentHistorique(estDevis, numero) {
            const key = estDevis ? 'pe_devis' : 'pe_factures';
            const totalTexte = document.getElementById('cart-total')?.innerText || '0';
            const doc = {
                id: Date.now(), numero: String(numero || ''), createdAt: currentDocumentCreatedAt, garantie: document.getElementById('facture-garantie')?.value.trim() || '',
                client: document.getElementById('client-name').value.trim() || 'Client non précisé',
                note: document.getElementById('client-note').value.trim(),
                validite: document.getElementById('devis-validity')?.value || '',
                livraison: document.getElementById('devis-delivery')?.value || '',
                paiement: document.getElementById('devis-payment')?.value || '',
                devise: deviseActuelle, articles: panier.map(a => ({...a})),
                mainOeuvreNom: document.getElementById('main-oeuvre-nom')?.value || 'Main-d’œuvre', mainOeuvreMontant: document.getElementById('main-oeuvre-montant')?.value || '',
                deplacementNom: document.getElementById('deplacement-nom')?.value || 'Frais de déplacement', deplacementMontant: document.getElementById('deplacement-montant')?.value || '',
                tvaActive: document.getElementById('tva-active').checked,
                tvaTaux: document.getElementById('tva-taux').value, tvaBase: document.getElementById('tva-base')?.value || 'complet',
                acompteTaux: document.getElementById('acompte-taux')?.value || '', acomptePaye: document.getElementById('acompte-paye')?.value || '',
                statut: document.getElementById('statut-select')?.value || 'PAYÉ',
                deductionActive: !!document.getElementById('deduction-active')?.checked,
                deductionTaux: document.getElementById('deduction-taux')?.value || '',
                deductionNom: document.getElementById('deduction-nom')?.value || '', deductionBase: document.getElementById('deduction-base')?.value || 'complet',
                total: lireNombreDepuisTexte(totalTexte), date: currentDocumentCreatedAt,
            };
            try {
                const liste = JSON.parse(localStorage.getItem(key) || '[]');
                const existant = liste.findIndex(x => String(x.numero) === doc.numero && String(x.client || '') === doc.client);
                if (existant >= 0) liste.splice(existant, 1);
                liste.unshift(doc);
                localStorage.setItem(key, JSON.stringify(liste));
                if (!estDevis) afficherHistoriqueFactures();
                else afficherHistoriqueDevis();
            } catch (e) { console.error('Historique non enregistré', e); }
        }
        function enregistrerFacture() {
            if (!documentContientUnePrestation()) { alert('Ajoutez au moins une désignation, une main-d’œuvre ou des frais de déplacement avant d’enregistrer cette facture.'); return; }
            enregistrerDocumentHistorique(false);
            alert('Facture enregistrée sur cet appareil.');
        }
        let typeHistoriqueOuvert = 'facture';
        let pageHistoriqueDocuments = 0;
        const TAILLE_PAGE_HISTORIQUE = 20;
        function ouvrirHistoriqueDocuments(type) {
            typeHistoriqueOuvert = type === 'devis' ? 'devis' : (type === 'recu' ? 'recu' : 'facture');
            const modal = document.getElementById('documents-history-modal');
            const titre = document.getElementById('documents-history-title');
            const sousTitre = document.getElementById('documents-history-subtitle');
            const recherche = document.getElementById('documents-history-search');
            if (!modal || !titre || !recherche) {
                throw new Error('Éléments de la fenêtre historique introuvables.');
            }
            titre.textContent = typeHistoriqueOuvert === 'devis' ? 'Mes devis' : (typeHistoriqueOuvert === 'recu' ? 'Mes reçus' : 'Mes factures');
            if (sousTitre) sousTitre.textContent = 'Les 20 documents les plus récents sont affichés. La recherche parcourt tout l’historique.';
            recherche.value = '';
            pageHistoriqueDocuments = 0;
            modal.classList.remove('hidden');
            document.body.style.overflow = 'hidden';
            afficherHistoriqueFactures();
            afficherHistoriqueDevis();
            afficherListeHistoriqueDocuments();
            setTimeout(() => recherche.focus(), 80);
        }
        window.ouvrirHistoriqueDocuments = ouvrirHistoriqueDocuments;
        window.ouvrirHistoriqueRecus = ouvrirHistoriqueRecus;
        function fermerHistoriqueDocuments() {
            const modal = document.getElementById('documents-history-modal');
            if (modal && !modal.classList.contains('hidden')) {
                modal.classList.add('hidden');
                document.body.style.overflow = '';
            }
        }
        function donneesHistoriqueDocuments(type) {
            const key = type === 'devis' ? 'pe_devis' : (type === 'recu' ? 'pe_recus' : 'pe_factures');
            try {
                const liste = JSON.parse(localStorage.getItem(key) || '[]');
                return Array.isArray(liste) ? liste.slice().sort((a,b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime()) : [];
            } catch (e) { console.error('Historique illisible :', e); return []; }
        }
        function calculerTotalDocumentHistorique(doc) {
            if (Number.isFinite(Number(doc.total)) && doc.total !== undefined && doc.total !== null) return Number(doc.total);
            return (doc.articles || []).reduce((s,a) => s + Number(a.qte || 0) * Number(a.prix || 0), 0);
        }
        function afficherListeHistoriqueDocuments() {
            const zone = document.getElementById('documents-history-list');
            const recherche = document.getElementById('documents-history-search');
            const compteur = document.getElementById('documents-history-count');
            if (!zone) return;
            const type = typeHistoriqueOuvert;
            const listeComplete = donneesHistoriqueDocuments(type);
            const normaliserRecherche = valeur => String(valeur ?? '').toLocaleLowerCase('fr').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
            const terme = normaliserRecherche(recherche?.value || '').trim();
            const correspondants = terme ? listeComplete.filter(doc => {
                const total = type === 'recu' ? Number(doc.montant||0) : calculerTotalDocumentHistorique(doc);
                const date = doc.date ? new Date(doc.date).toLocaleDateString('fr-FR') : '';
                const champs = [doc.numero, doc.client, date, total, total.toLocaleString('fr-FR'), doc.devise, (doc.articles || []).map(a => a.nom || a.article || a.designation || '').join(' ')];
                return normaliserRecherche(champs.join(' ')).includes(terme);
            }) : listeComplete;
            const nombrePages = Math.max(1, Math.ceil(correspondants.length / TAILLE_PAGE_HISTORIQUE));
            pageHistoriqueDocuments = Math.min(pageHistoriqueDocuments, nombrePages - 1);
            const debut = pageHistoriqueDocuments * TAILLE_PAGE_HISTORIQUE;
            const affiches = correspondants.slice(debut, debut + TAILLE_PAGE_HISTORIQUE);
            if (compteur) compteur.textContent = terme
                ? `${correspondants.length} résultat(s) trouvé(s) · ${affiches.length} affiché(s)`
                : `${listeComplete.length} document(s) enregistré(s) · 20 affichés au maximum par page`;
            const precedent = document.getElementById('documents-history-prev');
            const suivant = document.getElementById('documents-history-next');
            const pageLabel = document.getElementById('documents-history-page');
            const pagination = document.getElementById('documents-history-pagination');
            if (precedent) precedent.disabled = pageHistoriqueDocuments <= 0;
            if (suivant) suivant.disabled = pageHistoriqueDocuments >= nombrePages - 1;
            if (pageLabel) pageLabel.textContent = `${pageHistoriqueDocuments + 1} / ${nombrePages}`;
            if (pagination) pagination.classList.toggle('invisible', nombrePages <= 1);
            if (!affiches.length) {
                zone.innerHTML = `<div class="text-center py-10"><p class="text-2xl mb-2">🔎</p><p class="text-sm font-semibold text-slate-700">${terme ? 'Aucun document correspondant' : 'Aucun document enregistré pour le moment.'}</p><p class="text-xs text-slate-400 mt-1">${terme ? 'Essayez un autre numéro, nom de client, date ou montant.' : 'Vos documents enregistrés apparaîtront ici.'}</p></div>`;
                return;
            }
            zone.innerHTML = affiches.map(doc => {
                const total = (type === 'recu' ? Number(doc.montant||0) : calculerTotalDocumentHistorique(doc)).toLocaleString('fr-FR', {maximumFractionDigits:2});
                const date = doc.date ? new Date(doc.date).toLocaleDateString('fr-FR') : '';
                const id = Number(doc.id);
                const boutonPrincipal = type === 'recu'
                    ? `<button onclick="chargerRecuHistorique(${id})" class="text-xs px-3 py-2 rounded-lg bg-emerald-100 text-emerald-700 shrink-0">Ouvrir</button>`
                    : type === 'devis'
                    ? `<div class="flex gap-1 shrink-0"><button onclick="chargerDevis(${id})" class="text-xs px-3 py-2 rounded-lg bg-blue-100 text-blue-700">Ouvrir</button><button onclick="convertirDevisEnFacture(${id})" class="text-xs px-3 py-2 rounded-lg bg-emerald-100 text-emerald-700">Facture</button></div>`
                    : `<button onclick="chargerFactureHistorique(${id})" class="text-xs px-3 py-2 rounded-lg bg-blue-100 text-blue-700 shrink-0">Ouvrir</button>`;
                return `<div class="border border-slate-200 rounded-xl p-3 flex items-center justify-between gap-2"><div class="min-w-0"><p class="font-semibold text-slate-800 truncate">${echapperHTML(doc.numero || '')} · ${echapperHTML(doc.client || 'Client non précisé')}</p><p class="text-xs text-slate-500 mt-1">${date} · ${total} ${echapperHTML(doc.devise || '')}</p></div>${boutonPrincipal}</div>`;
            }).join('');
        }
        function changerPageHistoriqueDocuments(decalage) {
            pageHistoriqueDocuments = Math.max(0, pageHistoriqueDocuments + Number(decalage || 0));
            afficherListeHistoriqueDocuments();
            document.getElementById('documents-history-list')?.scrollTo({top: 0, behavior: 'smooth'});
        }
        function afficherHistoriqueFactures() {
            // L’historique complet reste dans localStorage ; seule la fenêtre en affiche 20 à la fois.
            const zone = document.getElementById('factures-history');
            if (zone) zone.innerHTML = '';
            if (typeHistoriqueOuvert === 'facture' && !document.getElementById('documents-history-modal')?.classList.contains('hidden')) afficherListeHistoriqueDocuments();
        }
        function appliquerDocumentHistorique(doc, mode) {
            if (!doc || (mode !== 'facture' && mode !== 'devis')) return false;

            // IMPORTANT : basculer d'abord l'interface dans le bon mode. Ensuite seulement,
            // injecter les données historiques afin qu'aucune restauration d'état ne les écrase.
            if (modeDocument !== mode) changerMode(mode);

            const valeur = (id, v) => {
                const el = document.getElementById(id);
                if (el) el.value = v == null ? '' : String(v);
            };
            const coche = (id, v) => {
                const el = document.getElementById(id);
                if (el) el.checked = !!v;
            };

            modeDocument = mode;
            panier = Array.isArray(doc.articles) ? doc.articles.map(a => ({ ...a })) : [];
            valeur('main-oeuvre-nom', doc.mainOeuvreNom || 'Main-d’œuvre'); valeur('main-oeuvre-montant', doc.mainOeuvreMontant || '');
            valeur('deplacement-nom', doc.deplacementNom || 'Frais de déplacement'); valeur('deplacement-montant', doc.deplacementMontant || '');
            document.getElementById('main-oeuvre-form')?.classList.toggle('hidden', !(Number(doc.mainOeuvreMontant) > 0)); document.getElementById('deplacement-form')?.classList.toggle('hidden', !(Number(doc.deplacementMontant) > 0));

            valeur('client-name', doc.client || '');
            valeur('client-note', doc.note || '');
            valeur('devis-validity', mode === 'devis' ? (doc.validite || '') : '');
            valeur('devis-delivery', mode === 'devis' ? (doc.livraison || '') : '');
            valeur('devis-payment', mode === 'devis' ? (doc.paiement || '') : ''); valeur('facture-garantie', mode === 'facture' ? (doc.garantie || '') : ''); currentDocumentCreatedAt=doc.createdAt||doc.date||new Date().toISOString();
            const dateEl=document.getElementById('preview-date'); if(dateEl)dateEl.textContent=dateLisibleDocument(currentDocumentCreatedAt);
            valeur(mode === 'devis' ? 'quote-number-input' : 'invoice-number-input',
                doc.numero || (mode === 'devis' ? getFormattedQuoteNumber(numeroDevisActuel) : getFormattedInvoiceNumber(numeroFactureActuel)));

            deviseActuelle = doc.devise || 'CDF';
            if (selectDevise && inputDeviseLibre) {
                if (['CDF', 'USD', 'EURO', 'FCFA'].includes(deviseActuelle)) {
                    selectDevise.value = deviseActuelle;
                    inputDeviseLibre.value = '';
                    inputDeviseLibre.classList.add('hidden');
                } else {
                    selectDevise.value = 'AUTRE';
                    inputDeviseLibre.value = deviseActuelle;
                    inputDeviseLibre.classList.remove('hidden');
                }
            }

            coche('tva-active', doc.tvaActive);
            valeur('tva-taux', doc.tvaTaux || ''); valeur('tva-base', doc.tvaBase || 'complet');
            coche('deduction-active', doc.deductionActive);
            valeur('deduction-taux', doc.deductionTaux || '');
            valeur('deduction-nom', doc.deductionNom || ''); valeur('deduction-base', doc.deductionBase || 'complet'); valeur('acompte-taux', doc.acompteTaux || ''); valeur('acompte-paye', doc.acomptePaye || '');
            document.getElementById('deduction-options')?.classList.toggle('hidden', !doc.deductionActive);

            // Le statut n'a de sens que pour une facture. Un devis reste un devis.
            valeur('statut-select', mode === 'devis' ? 'PAYÉ' :
                (['PAYÉ', 'CRÉDIT', 'ATTENTE'].includes(doc.statut) ? doc.statut : 'PAYÉ'));

            // Synchronisation complète formulaire / lignes / montants / aperçu.
            document.getElementById('preview-client').textContent = doc.client || 'Comptant / Client de passage';
            document.getElementById('preview-invoice-tag').textContent =
                (mode === 'devis' ? 'DEVIS ' : 'FACTURE ') +
                (doc.numero || (mode === 'devis' ? getFormattedQuoteNumber(numeroDevisActuel) : getFormattedInvoiceNumber(numeroFactureActuel)));
            document.getElementById('preview-badge-statut')?.classList.toggle('hidden', mode === 'devis');
            if (mode !== 'devis' && typeof changerStatut === 'function') changerStatut();
            actualiserLibelleTotal();
            if (typeof mettreAJourTVA === 'function') mettreAJourTVA();
            if (typeof mettreAJourDeduction === 'function') mettreAJourDeduction();
            afficherPanier();
            actualiserNoteApercu();
            synchroniserApercuDocument();

            // Mémoriser le document chargé comme état courant, pas comme brouillon précédent.
            etatsDocuments[mode] = capturerEtatDocument();
            return true;
        }

        function chargerFactureHistorique(id) {
            const f = donneesHistoriqueDocuments('facture').find(x => Number(x.id) === Number(id));
            if (!f) return;
            fermerHistoriqueDocuments();
            ouvrirOngletPesa('facture');
            appliquerDocumentHistorique(f, 'facture');
        }

        function enregistrerDevis() {
            if (!documentContientUnePrestation()) { alert('Ajoutez au moins une désignation, une main-d’œuvre ou des frais de déplacement avant d’enregistrer ce devis.'); return; }
            const devis = {
                id: Date.now(), numero: numeroDevisSaisi(), createdAt: currentDocumentCreatedAt,
                client: document.getElementById('client-name').value.trim(),
                note: document.getElementById('client-note').value.trim(),
                validite: document.getElementById('devis-validity').value,
                livraison: document.getElementById('devis-delivery').value.trim(),
                paiement: document.getElementById('devis-payment').value.trim(),
                devise: deviseActuelle, articles: panier.map(a => ({...a})),
                mainOeuvreNom: document.getElementById('main-oeuvre-nom')?.value || 'Main-d’œuvre', mainOeuvreMontant: document.getElementById('main-oeuvre-montant')?.value || '',
                deplacementNom: document.getElementById('deplacement-nom')?.value || 'Frais de déplacement', deplacementMontant: document.getElementById('deplacement-montant')?.value || '',
                tvaActive: document.getElementById('tva-active').checked,
                tvaTaux: document.getElementById('tva-taux').value, tvaBase: document.getElementById('tva-base')?.value || 'complet',
                acompteTaux: document.getElementById('acompte-taux')?.value || '', acomptePaye: document.getElementById('acompte-paye')?.value || '',
                deductionActive: !!document.getElementById('deduction-active')?.checked,
                deductionTaux: document.getElementById('deduction-taux')?.value || '',
                deductionNom: document.getElementById('deduction-nom')?.value || '', deductionBase: document.getElementById('deduction-base')?.value || 'complet',
                date: currentDocumentCreatedAt
            };
            const liste = JSON.parse(localStorage.getItem('pe_devis') || '[]');
            liste.unshift(devis);
            localStorage.setItem('pe_devis', JSON.stringify(liste));
            numeroDevisActuel++;
            localStorage.setItem('pe_quote_num', numeroDevisActuel);
            document.getElementById('quote-number-input').value = getFormattedQuoteNumber(numeroDevisActuel);
            document.getElementById('preview-invoice-tag').innerText = 'DEVIS ' + getFormattedQuoteNumber(numeroDevisActuel);
            afficherHistoriqueDevis();
            alert('Devis enregistré sur cet appareil. Il restera disponible dans ce navigateur.');
        }
        function afficherHistoriqueDevis() {
            // Les devis restent tous conservés ; l’affichage détaillé se fait dans la fenêtre dédiée.
            const zone = document.getElementById('devis-history');
            if (zone) zone.innerHTML = '';
            if (typeHistoriqueOuvert === 'devis' && !document.getElementById('documents-history-modal')?.classList.contains('hidden')) afficherListeHistoriqueDocuments();
        }
        function echapperHTML(val) { return String(val ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
        function chargerDevis(id) {
            const d = donneesHistoriqueDocuments('devis').find(x => Number(x.id) === Number(id));
            if (!d) return;
            fermerHistoriqueDocuments();
            ouvrirOngletPesa('devis');
            appliquerDocumentHistorique(d, 'devis');
        }
        function convertirDevisEnFacture(id) {
            const d = donneesHistoriqueDocuments('devis').find(x => Number(x.id) === Number(id));
            if (!d) return;
            fermerHistoriqueDocuments();
            ouvrirOngletPesa('facture');
            const nouvelleFacture = {
                ...d,
                numero: getFormattedInvoiceNumber(numeroFactureActuel),
                validite: '', livraison: '', paiement: '',
                statut: 'ATTENTE',
                id: Date.now(), createdAt: new Date().toISOString()
            };
            appliquerDocumentHistorique(nouvelleFacture, 'facture');
            document.getElementById('statut-select').value = 'ATTENTE';
            changerStatut();
            etatsDocuments.facture = capturerEtatDocument();
        }



        ['client-name','invoice-number-input','quote-number-input','statut-select','facture-garantie','devis-validity'].forEach(id=>{const el=document.getElementById(id);if(el){el.addEventListener('input',()=>{actualiserCodeQR();actualiserGarantieApercu();});el.addEventListener('change',()=>{actualiserCodeQR();actualiserGarantieApercu();});}});
                document.getElementById('documents-history-search')?.addEventListener('input', function(){ pageHistoriqueDocuments = 0; afficherListeHistoriqueDocuments(); });

        // Expose explicitement les fonctions appelées depuis les boutons HTML.
        // Cela évite les problèmes de résolution des gestionnaires inline selon le navigateur.
        window.ouvrirHistoriqueDocuments = ouvrirHistoriqueDocuments;
        window.ouvrirHistoriqueRecus = ouvrirHistoriqueRecus;
        window.fermerHistoriqueDocuments = fermerHistoriqueDocuments;
        window.changerPageHistoriqueDocuments = changerPageHistoriqueDocuments;
        window.chargerFactureHistorique = chargerFactureHistorique;
        window.chargerDevis = chargerDevis;
        window.convertirDevisEnFacture = convertirDevisEnFacture;

        changerStatut();
        changerMode('facture');
        mettreAJourTVA();
        afficherHistoriqueDevis();
        afficherHistoriqueFactures();


// Contrôle Freemium commun aux boutons Générer et Partager.
(function () {
    const FREE_USES = 5;
    const USES_KEY = 'pesa_freemium_uses_v1';
    let actionEnAttente = null;
    let adTimer = null;
    let repriseAutorisee = false;

    function lireUtilisations() {
        const n = parseInt(localStorage.getItem(USES_KEY) || '0', 10);
        return Number.isFinite(n) && n > 0 ? n : 0;
    }
    function actualiserCompteur() {
        const zone = document.getElementById('pesa-freemium-counter');
        const valeur = document.getElementById('pesa-freemium-remaining');
        if (!zone || !valeur) return;
        const premium = window.pesaPremiumActive === true || localStorage.getItem('pesa_premium_active') === '1';
        if (premium) { zone.classList.add('hidden'); return; }
        zone.classList.remove('hidden');
        const restantes = Math.max(0, FREE_USES - lireUtilisations());
        valeur.textContent = restantes + '/5';
        zone.title = restantes === 1 ? 'Il vous reste une utilisation gratuite.' : 'Il vous reste ' + restantes + ' utilisations gratuites.';
        if (restantes === 0) {
            zone.classList.remove('border-emerald-200', 'bg-emerald-50', 'text-emerald-800');
            zone.classList.add('border-amber-200', 'bg-amber-50', 'text-amber-800');
            zone.innerHTML = '🔒 Essais gratuits épuisés — choisissez une option pour continuer.';
        } else {
            zone.classList.remove('border-amber-200', 'bg-amber-50', 'text-amber-800');
            zone.classList.add('border-emerald-200', 'bg-emerald-50', 'text-emerald-800');
            zone.innerHTML = '🎁 Essais gratuits : <span id="pesa-freemium-remaining">' + restantes + '/5</span> utilisations restantes';
        }
    }
    window.actualiserCompteurPesa = actualiserCompteur;
    window.enregistrerUtilisationPesa = function () {
        if (localStorage.getItem('pesa_premium_active') === '1' || window.pesaPremiumActive === true) return;
        localStorage.setItem(USES_KEY, String(lireUtilisations() + 1));
        actualiserCompteur();
    };
    function fermerModal() {
        if (adTimer) { clearInterval(adTimer); adTimer = null; }
        document.getElementById('pesa-freemium-modal')?.classList.add('hidden');
        document.body.style.overflow = '';
    }
    window.fermerFreemiumPesa = fermerModal;

    function extrairePublicites(data) {
        if (!data || data.actif === false) return [];
        let list = Array.isArray(data) ? data : (data.publicites || data.promos || data['publicités'] || [data]);
        return list.filter(x => x && x.actif !== false && typeof x.lien === 'string' && /^https?:\/\//i.test(x.lien) && ((x.texte && String(x.texte).trim()) || (x.image && /^https?:\/\//i.test(x.image))));
    }
    function melanger(list) {
        const a = list.slice();
        for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
        return a;
    }
    async function chargerPublicites() {
        const cacheKey = 'pesa_freemium_promos_cache_v1';
        try {
            const response = await fetch('https://raw.githubusercontent.com/Malongiex/promo-facture/main/promo.json', { cache: 'no-store', headers: { Accept: 'application/json' } });
            if (!response.ok) throw new Error('Publicités indisponibles');
            const data = await response.json();
            const list = extrairePublicites(data);
            if (list.length) localStorage.setItem(cacheKey, JSON.stringify(list));
            return list;
        } catch (_) {
            try { return extrairePublicites(JSON.parse(localStorage.getItem(cacheKey) || '[]')); } catch (_) { return []; }
        }
    }
    function afficherPub(pub, index, total, suite) {
        const image = document.getElementById('pesa-ad-image');
        const texte = document.getElementById('pesa-ad-text');
        const lien = document.getElementById('pesa-ad-link');
        const progress = document.getElementById('pesa-ad-progress');
        const bar = document.getElementById('pesa-ad-progressbar');
        texte.textContent = pub.texte || 'Découvrez cette offre.';
        if (pub.image && /^https?:\/\//i.test(pub.image)) { image.src = pub.image; image.classList.remove('hidden'); }
        else { image.removeAttribute('src'); image.classList.add('hidden'); }
        lien.href = pub.lien;
        const duration = 6000, started = Date.now();
        if (adTimer) clearInterval(adTimer);
        adTimer = setInterval(function () {
            const elapsed = Date.now() - started;
            const remaining = Math.max(0, Math.ceil((duration - elapsed) / 1000));
            progress.textContent = 'Publicité ' + (index + 1) + '/' + total + ' — votre document reprend dans ' + remaining + ' s';
            bar.style.width = Math.min(100, elapsed / duration * 100) + '%';
            if (elapsed >= duration) { clearInterval(adTimer); adTimer = null; suite(); }
        }, 150);
    }
    async function lancerSequencePub() {
        const pubs = melanger(await chargerPublicites());
        if (!pubs.length) {
            alert('Aucune publicité partenaire n’est disponible pour le moment. Réessayez plus tard ou activez votre clé définitive.');
            return;
        }
        document.getElementById('pesa-freemium-choices').classList.add('hidden');
        document.getElementById('pesa-freemium-adstage').classList.remove('hidden');
        // Deux annonces au maximum, tirées au hasard parmi celles de GitHub.
        const selection = pubs.slice(0, Math.min(2, pubs.length));
        let index = 0;
        const suivante = function () {
            if (index >= selection.length) {
                // Ne pas lancer automatiquement le téléchargement/partage depuis le timer :
                // les navigateurs exigent un nouveau geste utilisateur pour ouvrir
                // le sélecteur de fichiers ou la feuille de partage native.
                if (adTimer) { clearInterval(adTimer); adTimer = null; }
                document.getElementById('pesa-ad-progress').textContent = 'Publicité terminée. Vous pouvez maintenant continuer.';
                document.getElementById('pesa-ad-progressbar').style.width = '100%';
                const continuer = document.getElementById('pesa-continue-action');
                if (continuer) {
                    const action = actionEnAttente;
                    const label = action === window.telechargerPDFInterne ? 'GÉNÉRER MON PDF' : 'OUVRIR LE PARTAGE';
                    continuer.textContent = 'CONTINUER — ' + label;
                    continuer.classList.remove('hidden');
                    continuer.onclick = function () {
                        // Ce gestionnaire est déclenché par un vrai clic utilisateur.
                        // Appeler directement la fonction originale évite le clic
                        // JavaScript simulé, qui perd l'activation utilisateur sur
                        // Safari, Android et certains navigateurs desktop.
                        const actionAReprendre = actionEnAttente;
                        continuer.disabled = true;
                        fermerModal();
                        actionEnAttente = null;
                        if (typeof actionAReprendre === 'function') {
                            Promise.resolve(actionAReprendre()).finally(function () {
                                continuer.disabled = false;
                            });
                        } else {
                            continuer.disabled = false;
                            alert('Action introuvable. Revenez à l’application et réessayez.');
                        }
                    };
                }
                return;
            }
            const pub = selection[index];
            afficherPub(pub, index, selection.length, function () { index++; suivante(); });
        };
        suivante();
    }
    function ouvrirChoix(action) {
        actionEnAttente = action;
        const modal = document.getElementById('pesa-freemium-modal');
        if (!modal) { alert('Impossible d’ouvrir les options Freemium.'); return; }
        document.getElementById('pesa-freemium-choices').classList.remove('hidden');
        document.getElementById('pesa-freemium-adstage').classList.add('hidden');
        document.getElementById('pesa-continue-action')?.classList.add('hidden');
        modal.classList.remove('hidden'); document.body.style.overflow = 'hidden';
        const label = action === window.telechargerPDFInterne ? 'GÉNÉRER' : 'PARTAGER';
        document.getElementById('pesa-watch-ad').textContent = '📺 REGARDER LA PUB ET ' + label + ' MON DOCUMENT';
    }
    async function autoriser(action) {
        await Promise.resolve(window.pesaPremiumReady || false);
        const premium = window.pesaPremiumActive === true || localStorage.getItem('pesa_premium_active') === '1';
        if (premium) { action(); return; }
        if (lireUtilisations() < FREE_USES) { action(); return; }
        ouvrirChoix(action);
    }
    window.telechargerPDF = function () {
        if (repriseAutorisee) { repriseAutorisee = false; return window.telechargerPDFInterne(); }
        return autoriser(window.telechargerPDFInterne);
    };
    window.partagerPDF = function () {
        if (repriseAutorisee) { repriseAutorisee = false; return window.partagerPDFInterne(); }
        return autoriser(window.partagerPDFInterne);
    };
    window.telechargerPDFInterne = telechargerPDFInterne;
    window.partagerPDFInterne = partagerPDFInterne;

    document.addEventListener('DOMContentLoaded', function () {
        document.getElementById('pesa-watch-ad')?.addEventListener('click', lancerSequencePub);
        document.getElementById('pesa-back-to-app')?.addEventListener('click', function () {
            actionEnAttente = null;
            fermerModal();
        });
        actualiserCompteur();
        Promise.resolve(window.pesaPremiumReady || false).then(function (premium) {
            window.pesaPremiumActive = premium === true;
            actualiserCompteur();
        });
        window.addEventListener('storage', actualiserCompteur);
    });
})();
