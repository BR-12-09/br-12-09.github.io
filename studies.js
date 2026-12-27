'use strict';

// Case studies are separate from runnable project demos. They have no server dependencies.
function caseHeading(date, team) {
  return '<div class="study-meta"><span>ESIEE Paris</span><span>'+date+'</span><span>'+team+'</span></div>';
}
function explainer(name, choices) {
  return '<section class="lesson"><h3>'+name+'</h3>'+
    '<div class="choices" role="group" aria-label="'+name+'">'+
      choices.map((label,i)=>'<button type="button" aria-pressed="'+(i===0)+'">'+label+'</button>').join('')+
    '</div><div class="lesson-content" aria-live="polite"></div></section>';
}
function connectLesson(render) {
  const box=detail.querySelector('.lesson-content');
  const controls=Array.from(detail.querySelectorAll('.choices button'));
  function choose(i) {
    controls.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
    box.innerHTML=render(i);
  }
  controls.forEach((b,k)=>b.addEventListener('click',()=>choose(k)));
  choose(0);
}
const studies={
  parkinson(p) {
    const stages=[
      [t('Collecte','Collection'),t('Six sources médicales','Six medical sources'),
       t('Un outil de collecte récupérait les textes de six sources, dont l’OMS, l’Institut Pasteur et France Parkinson. Le stockage au format JSON permettait de garder le lien entre un texte et sa source.',
       'A scraper collected texts from six sources, including the WHO, Institut Pasteur and France Parkinson. JSON records kept each text linked to its source.')],
      [t('Recherche','Retrieval'),t('Retrouver les passages utiles','Finding relevant passages'),
       t('Une question en français déclenchait une recherche de similarité dans l’index FAISS. LangChain transmettait les passages retenus au modèle avec la question.',
       'A question in French triggered a similarity search in FAISS. LangChain passed the retrieved passages to the model alongside the question.')],
      [t('Réponse','Response'),t('Rédaction avec Command R+','Writing with Command R+'),
       t('Le modèle de Cohere s’appuyait sur les extraits fournis pour rédiger une réponse. Nous avons utilisé FastAPI pour relier le chatbot à l’interface du site.',
       'Cohere’s model used the retrieved excerpts to draft a response. A FastAPI endpoint connected this process to the website.')]
    ];
    show(p.name,caseHeading(t('Février – avril 2025','February – April 2025'),t('Projet en équipe','Team project'))+
      '<p>'+t('Notre équipe a conçu un chatbot pour un site francophone d’information sur la maladie de Parkinson. Le défi était de savoir sur quels textes reposait chaque réponse.',
      'Our team built a chatbot for a French-language website about Parkinson’s disease. We wanted to understand which documents supported each answer.')+'</p>'+
      '<h3>'+t('Mes essais avec BLOOMZ','My experiments with BLOOMZ')+'</h3><p>'+
      t('J’ai évalué les réponses en français et ajusté les paramètres de génération. Même quand la formulation s’améliorait, il restait difficile de vérifier l’origine des informations. Nous avons choisi une architecture RAG pour rechercher les documents avant de générer la réponse.',
      'I evaluated answers in French and adjusted the generation settings. Even when the wording improved, it was difficult to verify the source of the information. We chose retrieval-augmented generation (RAG) to find supporting documents before drafting each answer.')+'</p>'+
      explainer(t('Du document à la réponse','From source to answer'),stages.map(s=>s[0]))+
      '<h3>'+t('Un contrôle à ajouter','A check I would add')+'</h3><p>'+
      t('Je testerais les questions auxquelles le corpus ne répond pas. Dans ce cas, le comportement attendu serait de signaler le manque de sources. Le prototype avait un objectif d’information générale et n’a pas été conçu pour établir un diagnostic.',
      'I would test questions the source material cannot answer. In those cases I would want the chatbot to flag insufficient evidence. The prototype was designed for general information and has no diagnostic role.')+'</p>');
    connectLesson(i=>'<strong>'+stages[i][1]+'</strong><p>'+stages[i][2]+'</p>');
  },
  deepfake(p) {
    const patterns=[
      [0,0,1, 0,0,1, 0,0,1],
      [0,0,0, 0,0,0, 1,1,1],
      [1,1,1, 1,1,1, 1,1,1]
    ];
    const filter=[-1,0,1,-1,0,1,-1,0,1];
    const explanations=[
      t('La colonne de droite est claire et celle de gauche sombre. Sur ces trois lignes, le filtre détecte un bord vertical.',
        'The right column is bright and the left column is dark. This filter detects a vertical edge across all three rows.'),
      t('L’image présente un bord horizontal. Les colonnes de gauche et de droite sont identiques, donc ce filtre vertical ne réagit pas.',
        'The image has a horizontal edge. Its left and right columns are identical, so this vertical filter does not respond.'),
      t('Tous les pixels ont la même intensité. La différence entre les deux colonnes est nulle.',
        'All pixels have the same intensity. The two columns cancel out.')
    ];
    show(p.name,caseHeading(t('Avril – juin 2024','April – June 2024'),t('Équipe de quatre','Team of four'))+
      '<p>'+t('Notre tâche consistait à classer une image dans l’une de deux catégories, authentique ou manipulée. J’ai participé à la conception et à l’entraînement du réseau de neurones convolutif (CNN) en Python.',
        'We worked on binary image classification. Given an image, the network predicted whether it was authentic or manipulated. I helped design and train the convolutional neural network (CNN) in Python.')+'</p>'+
      '<h3>'+t('Ce qu’apprend un filtre','What a filter learns')+'</h3><p>'+
      t('Dans un CNN, un même filtre parcourt les différentes zones d’une image. L’entraînement ajuste ses coefficients pour repérer les motifs utiles à la classification.',
        'In a CNN, the same filter moves across different regions of an image. Training adjusts its weights to recognise patterns that help classify the image.')+'</p>'+
      explainer(t('Essayer un filtre de contours','Try an edge filter'),t(['Bord vertical','Bord horizontal','Zone uniforme'],['Vertical edge','Horizontal edge','Uniform area']))+
      '<p class="note">'+t('Cette illustration utilise neuf pixels et un filtre choisi à la main. Le résultat du calcul mesure un contraste local. Il ne donne aucune probabilité de falsification.',
        'This illustration uses nine pixels and a hand-picked filter. The result measures local contrast and does not indicate the probability of manipulation.')+'</p>'+
      '<h3>'+t('Comment vérifier la généralisation ?','How would I test generalisation?')+'</h3><p>'+
      t('Je comparerais les erreurs sur des images de sources différentes et à plusieurs niveaux de compression. Cela aiderait à repérer un modèle qui confond les traces de compression avec des indices de manipulation.',
        'I would compare errors across image sources and compression levels. That would help reveal whether the model mistakes compression artefacts for signs of manipulation.')+'</p>');
    const table=(title,values,pixels)=>'<div class="array"><span>'+title+'</span><div class="matrix">'+values.map(x=>'<span class="'+(pixels&&x===0?'dark':'')+'">'+x+'</span>').join('')+'</div></div>';
    connectLesson(i=>{
      const total=patterns[i].reduce((r,x,k)=>r+x*filter[k],0);
      return '<div class="math">'+table(t('Pixels','Pixels'),patterns[i],true)+'<span aria-hidden="true">×</span>'+table(t('Filtre','Filter'),filter,false)+'<span aria-hidden="true">=</span><div class="array"><span>'+t('Somme','Sum')+'</span><strong>'+total+'</strong></div></div><p>'+t('On multiplie les valeurs case par case, puis on les additionne. ','Multiply corresponding cells, then add the products. ')+explanations[i]+'</p>';
    });
  }
};

