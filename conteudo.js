// Conteúdo do guia: cada item é uma otimização, com o caminho nos Ajustes e o passo a passo.
//   impacto: 3 = alto, 2 = médio, 1 = baixo (define a ordem das sugestões na tela Início)
//   repetir: a cada quantos dias o item volta a ficar pendente (null = fazer uma vez só)
// Os caminhos seguem o iOS recente; em versões antigas alguns itens ficam direto em Ajustes
// (por exemplo "Ajustes › Safari" em vez de "Ajustes › Apps › Safari").

const CATEGORIAS = [
  { id: 'bateria', nome: 'Bateria', icone: 'atividade', resumo: 'A causa nº 1 de lentidão em iPhone mais antigo.' },
  { id: 'armazenamento', nome: 'Armazenamento', icone: 'disco', resumo: 'Com pouco espaço livre, o iOS fica lento para tudo.' },
  { id: 'visual', nome: 'Efeitos visuais', icone: 'olho', resumo: 'Menos animação e transparência = menos trabalho para o processador.' },
  { id: 'fundo', nome: 'Segundo plano', icone: 'reiniciar', resumo: 'Apps trabalhando escondidos gastam processador e bateria.' },
  { id: 'sistema', nome: 'Sistema', icone: 'celular', resumo: 'Hábitos simples que mantêm o iOS em ordem.' },
  { id: 'recurso', nome: 'Último recurso', icone: 'alerta', resumo: 'Se nada mais adiantou.' },
];

const ITENS = [
  // ---------------------------------------------------------------- Bateria
  {
    id: 'saude-bateria', cat: 'bateria', impacto: 3, repetir: 30,
    titulo: 'Verificar a saúde da bateria',
    caminho: ['Ajustes', 'Bateria', 'Saúde e Carregamento'],
    passos: [
      'Abra o caminho acima e veja a "Capacidade Máxima".',
      'Se aparecer "Desempenho de pico limitado" ou "Manutenção", o iPhone já está reduzindo a velocidade.',
      'Anote a porcentagem na aba Registro deste app para acompanhar ao longo dos meses.',
    ],
    porque: 'Bateria desgastada não aguenta os picos de consumo do processador. Para o aparelho não desligar sozinho, o iOS limita o desempenho, e aí tudo fica lento.',
  },
  {
    id: 'trocar-bateria', cat: 'bateria', impacto: 3, repetir: null,
    titulo: 'Trocar a bateria (se estiver abaixo de 80%)',
    caminho: ['Assistência técnica autorizada Apple'],
    passos: [
      'Só vale se a Capacidade Máxima estiver abaixo de ~80% ou com "Desempenho de pico limitado".',
      'Prefira uma assistência autorizada Apple: bateria paralela costuma mostrar "Peça desconhecida" e durar menos.',
      'Faça um backup antes (Ajustes › [seu nome] › iCloud › Backup do iCloud).',
    ],
    porque: 'É a melhoria mais perceptível que dá para fazer num iPhone 11: o limite de desempenho some e o aparelho volta a responder como novo.',
  },
  {
    id: 'carregamento-otimizado', cat: 'bateria', impacto: 1, repetir: null,
    titulo: 'Ligar o Carregamento Otimizado',
    caminho: ['Ajustes', 'Bateria', 'Saúde e Carregamento', 'Carregamento Otimizado'],
    passos: [
      'Ative a opção. O iPhone aprende seu horário e segura a carga em 80% até perto da hora em que você costuma tirar da tomada.',
      'Evite deixar o celular esquentando enquanto carrega (embaixo do travesseiro, capinha grossa, jogando).',
    ],
    porque: 'Não acelera hoje, mas faz a bateria se desgastar mais devagar, e é ela que define a velocidade daqui a um ano.',
  },

  // ---------------------------------------------------------- Armazenamento
  {
    id: 'espaco-livre', cat: 'armazenamento', impacto: 3, repetir: 30,
    titulo: 'Deixar 15 a 20 GB livres',
    caminho: ['Ajustes', 'Geral', 'Armazenamento do iPhone'],
    passos: [
      'Espere a barra colorida carregar e veja quanto está livre.',
      'Na lista, toque nos apps maiores e veja "Documentos e Dados": é o cache e o conteúdo salvo pelo app.',
      'Anote o espaço livre na aba Registro.',
      'Os próximos itens desta seção mostram onde normalmente está o espaço sobrando.',
    ],
    porque: 'O iOS usa o espaço livre como memória de trabalho, para atualizações e para o cache dos apps. Com menos de ~10 GB livres num iPhone de 128 GB, tudo fica mais lento e os apps começam a fechar sozinhos.',
  },
  {
    id: 'desinstalar-nao-usados', cat: 'armazenamento', impacto: 2, repetir: null,
    titulo: 'Desinstalar apps não usados automaticamente',
    caminho: ['Ajustes', 'Apps', 'App Store', 'Desinstalar Apps Não Usados'],
    passos: [
      'Ative a opção. Em versões mais antigas do iOS ela fica em Ajustes › App Store.',
      'O iPhone remove o app que você não abre há tempo, mas mantém os dados e o ícone. Ao tocar no ícone, ele baixa de novo.',
    ],
    porque: 'Libera espaço sem você precisar escolher o que apagar e sem perder nada.',
  },
  {
    id: 'fotos-otimizar', cat: 'armazenamento', impacto: 2, repetir: null,
    titulo: 'Otimizar o armazenamento das fotos',
    caminho: ['Ajustes', 'Fotos', 'Otimizar Armazenamento do iPhone'],
    passos: [
      'Só aparece se "Fotos do iCloud" estiver ligado (precisa de espaço no iCloud).',
      'Com a opção marcada, as fotos originais ficam no iCloud e o iPhone guarda versões menores.',
      'Sem iCloud: passe as fotos e vídeos para o PC (cabo + "Fotos" do Windows) e apague do celular.',
    ],
    porque: 'Fotos e vídeos costumam ser a maior parte do armazenamento ocupado.',
  },
  {
    id: 'fotos-apagadas', cat: 'armazenamento', impacto: 2, repetir: 30,
    titulo: 'Esvaziar "Apagados Recentemente" nas Fotos',
    caminho: ['Fotos', 'Álbuns', 'Apagados Recentemente'],
    passos: [
      'Abra o álbum (pede Face ID ou código).',
      'Toque em "Selecionar" › "Apagar Tudo".',
      'Atenção: depois disso as fotos não voltam mais.',
    ],
    porque: 'Foto apagada continua ocupando espaço por 30 dias nesse álbum. Quem acabou de fazer uma limpeza não vê o espaço liberado até esvaziar aqui.',
  },
  {
    id: 'whatsapp', cat: 'armazenamento', impacto: 3, repetir: 30,
    titulo: 'Limpar o WhatsApp',
    caminho: ['WhatsApp', 'Configurações', 'Armazenamento e dados', 'Gerenciar armazenamento'],
    passos: [
      'Em "Gerenciar armazenamento", comece pelos arquivos "Maiores que 5 MB" e pelos grupos que mais ocupam.',
      'Em Armazenamento e dados › Download automático de mídia, deixe vídeos e documentos como "Nunca" ou "Wi-Fi".',
      'Em Configurações › Conversas, desligue "Salvar no Rolo da Câmera" para não duplicar fotos de grupos na galeria.',
    ],
    porque: 'Vídeos, áudios e figurinhas de grupos se acumulam e chegam fácil a 10 ou 20 GB.',
  },
  {
    id: 'safari', cat: 'armazenamento', impacto: 1, repetir: 30,
    titulo: 'Limpar o histórico e os dados do Safari',
    caminho: ['Ajustes', 'Apps', 'Safari', 'Limpar Histórico e Dados'],
    passos: [
      'Em versões mais antigas do iOS: Ajustes › Safari.',
      'Você vai sair das contas de sites que usa no Safari (os apps não são afetados).',
      'Se este app estiver instalado na Tela de Início, os dados dele não são apagados por isso, mas faça o backup em Ajustes por garantia.',
    ],
    porque: 'Cache de sites cresce sem limite e deixa o Safari mais lento para abrir abas.',
  },
  {
    id: 'apps-cache', cat: 'armazenamento', impacto: 2, repetir: 60,
    titulo: 'Reinstalar apps com cache gigante',
    caminho: ['Ajustes', 'Geral', 'Armazenamento do iPhone', '(toque no app)'],
    passos: [
      'Procure apps em que "Documentos e Dados" passa de 1 GB: Instagram, TikTok, Facebook, Telegram, Spotify costumam estar aqui.',
      'Toque em "Apagar App" (não em "Desinstalar App", que mantém o cache) e instale de novo pela App Store.',
      'Música e podcasts baixados também aparecem aqui: apague o que já ouviu.',
      'Antes de apagar, confira se você sabe a senha da conta.',
    ],
    porque: 'O iPhone não deixa limpar o cache de outros apps. Reinstalar é o único jeito de zerar.',
  },

  // ----------------------------------------------------------- Efeitos visuais
  {
    id: 'reduzir-movimento', cat: 'visual', impacto: 3, repetir: null,
    titulo: 'Reduzir Movimento',
    caminho: ['Ajustes', 'Acessibilidade', 'Movimento', 'Reduzir Movimento'],
    passos: [
      'Ative a opção.',
      'As aberturas de apps passam a ser um "fade" rápido em vez de zoom. A sensação de velocidade melhora na hora.',
    ],
    porque: 'Menos animação para desenhar, e as transições ficam mais curtas.',
  },
  {
    id: 'reduzir-transparencia', cat: 'visual', impacto: 3, repetir: null,
    titulo: 'Reduzir Transparência',
    caminho: ['Ajustes', 'Acessibilidade', 'Tela e Tamanho do Texto', 'Reduzir Transparência'],
    passos: [
      'Ative a opção.',
      'Central de Controle, Dock e menus ficam com fundo sólido em vez de vidro desfocado.',
    ],
    porque: 'O efeito de vidro desfocado é dos mais pesados para a GPU, ainda mais nas versões recentes do iOS. No processador do iPhone 11 faz diferença na fluidez.',
  },
  {
    id: 'widgets', cat: 'visual', impacto: 2, repetir: null,
    titulo: 'Tirar widgets e papéis de parede pesados',
    caminho: ['Tela de Início e Tela Bloqueada'],
    passos: [
      'Segure o dedo na Tela de Início › remova widgets que você não olha (notícias, fotos, clima repetido).',
      'Evite papel de parede "dinâmico": Clima, Astronomia ou "Fotos em sequência" ficam se atualizando.',
      'Na Tela Bloqueada, deixe só os widgets que usa.',
    ],
    porque: 'Cada widget e papel de parede animado acorda apps em segundo plano para se atualizar.',
  },

  // ------------------------------------------------------------- Segundo plano
  {
    id: 'atualizacao-2plano', cat: 'fundo', impacto: 3, repetir: null,
    titulo: 'Desligar a Atualização em 2º Plano',
    caminho: ['Ajustes', 'Geral', 'Atualização em 2º Plano'],
    passos: [
      'Desligue para redes sociais, jogos, lojas e apps que você só abre de vez em quando.',
      'Deixe ligado só o essencial: banco (se avisa de Pix), mensagens, e-mail, mapas.',
      'Notificações continuam chegando normalmente.',
    ],
    porque: 'Sem isso, dezenas de apps acordam escondidos para baixar conteúdo, disputando processador e memória com o que você está usando.',
  },
  {
    id: 'localizacao', cat: 'fundo', impacto: 2, repetir: null,
    titulo: 'Rever o acesso à localização',
    caminho: ['Ajustes', 'Privacidade e Segurança', 'Serviços de Localização'],
    passos: [
      'Para cada app, escolha "Nunca" ou "Durante o Uso". "Sempre" só para quem realmente precisa (ex.: localizar família).',
      'Desligue "Localização Exata" em apps que não precisam (clima, lojas).',
    ],
    porque: 'GPS ativo em segundo plano gasta bateria e processador o tempo todo.',
  },

  // ------------------------------------------------------------------ Sistema
  {
    id: 'reiniciar', cat: 'sistema', impacto: 2, repetir: 7,
    titulo: 'Reiniciar o iPhone',
    caminho: ['Botão lateral + volume'],
    passos: [
      'Segure o botão lateral e um dos botões de volume até aparecer "deslizar para desligar".',
      'Deslize, espere uns 30 segundos e ligue segurando o botão lateral.',
      'Uma vez por semana já ajuda. A aba Atalhos mostra como criar um lembrete automático.',
    ],
    porque: 'Limpa a memória e encerra processos travados que vão acumulando com os dias.',
  },
  {
    id: 'atualizar-ios', cat: 'sistema', impacto: 2, repetir: 30,
    titulo: 'Manter o iOS atualizado',
    caminho: ['Ajustes', 'Geral', 'Atualização de Software'],
    passos: [
      'Instale as atualizações de correção (x.1, x.2...). Elas costumam trazer melhorias de desempenho.',
      'Numa versão grande nova (x.0), vale esperar a primeira correção se o iPhone estiver funcionando bem.',
      'Ative "Atualizações Automáticas" para não esquecer.',
    ],
    porque: 'As versões .1 e .2 corrigem lentidão e consumo de bateria das versões .0.',
  },
  {
    id: 'pos-atualizacao', cat: 'sistema', impacto: 1, repetir: null,
    titulo: 'Depois de atualizar, deixar carregando à noite',
    caminho: ['Tomada + Wi-Fi'],
    passos: [
      'Depois de uma atualização grande, deixe o iPhone na tomada e no Wi-Fi por 1 a 3 noites.',
      'Só depois disso avalie se ficou lento.',
    ],
    porque: 'Nesses primeiros dias o iOS reorganiza fotos, busca e arquivos em segundo plano, e o aparelho parece mais lento e esquenta. Isso passa sozinho.',
  },

  // ----------------------------------------------------------- Último recurso
  {
    id: 'restaurar', cat: 'recurso', impacto: 3, repetir: null,
    titulo: 'Apagar tudo e configurar como novo',
    caminho: ['Ajustes', 'Geral', 'Transferir ou Redefinir iPhone', 'Apagar Conteúdo e Ajustes'],
    passos: [
      'Antes: backup do WhatsApp (WhatsApp › Configurações › Conversas › Backup) e confira se Fotos, Contatos e Notas estão no iCloud.',
      'Exporte o backup deste app em Ajustes.',
      'Apague e, na configuração, escolha "Não transferir apps e dados" (configurar como novo).',
      'Entre no iCloud: fotos, contatos e notas voltam sozinhos. Instale só os apps que usa de verdade.',
      'Restaure o WhatsApp a partir do backup ao instalá-lo.',
    ],
    porque: 'Elimina anos de configurações, caches e restos acumulados. Restaurar o backup completo traria tudo isso de volta, por isso o ganho vem de configurar como novo.',
  },
];

// Receitas de Atalhos: o app Atalhos tem permissões que apps comuns não têm.
const ATALHOS = [
  {
    id: 'modo-leve', titulo: 'Atalho "Modo Leve"', icone: 'fogo',
    resumo: 'Um toque para economizar: Modo Pouca Energia e brilho menor.',
    passos: [
      'Abra o app Atalhos › aba Atalhos › toque em +.',
      'Toque em "Adicionar Ação", busque "Modo Pouca Energia" e escolha "Definir Modo Pouca Energia". Deixe "Ativar".',
      'Adicione a ação "Definir Brilho" e coloque 40%.',
      'Se quiser, adicione "Definir Bluetooth" › Desativar (só se não usar relógio ou fone).',
      'Toque no nome no topo e renomeie para exatamente: Modo Leve',
      'Pronto: o botão "Rodar Modo Leve" aqui embaixo passa a funcionar.',
    ],
    rodar: 'Modo Leve',
  },
  {
    id: 'auto-bateria', titulo: 'Automação: bateria abaixo de 30%', icone: 'atividade',
    resumo: 'Liga o Modo Pouca Energia sozinho, sem perguntar.',
    passos: [
      'No app Atalhos › aba Automação › toque em + (ou "Nova Automação").',
      'Escolha "Nível da Bateria" › "Cai Abaixo de" › 30%.',
      'Marque "Executar Imediatamente" (em vez de "Executar Após Confirmação").',
      'Toque em "Nova Automação em Branco" › Adicionar Ação › "Definir Modo Pouca Energia" › Ativar.',
    ],
  },
  {
    id: 'auto-reiniciar', titulo: 'Automação: lembrete de reiniciar', icone: 'reiniciar',
    resumo: 'Toda semana, um aviso para reiniciar o iPhone.',
    passos: [
      'No app Atalhos › aba Automação › +.',
      'Escolha "Horário do Dia", por exemplo 22:00, "Semanalmente" no domingo. Marque "Executar Imediatamente".',
      'Adicione a ação "Mostrar Notificação" com o texto: Hora de reiniciar o iPhone.',
      'Se a sua versão tiver a ação "Desligar" (com a opção Reiniciar), dá para usar ela no lugar da notificação.',
    ],
  },
];
