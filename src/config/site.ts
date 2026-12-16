/**
 * Conteúdo editável da página num único lugar.
 * Itens marcados com CONFIRMAR devem ser validados com a APVS antes de publicar.
 */
export const site = {
  name: 'Paulo Longo Jr. · Líder Regional APVS',
  shortName: 'Líder Regional APVS',
  locale: 'pt_BR',
  leader: {
    name: 'Paulo Longo Jr.',
    firstName: 'Paulo',
    role: 'Líder Regional APVS', // CONFIRMAR: o flyer usa "Regional Executivo"
    region: 'sua região', // CONFIRMAR: ex. "Grande São Paulo"
    instagram: 'https://www.instagram.com/paulo_jr_apvs/',
    instagramHandle: '@paulo_jr_apvs',
  },
  // CONFIRMAR: número vindo do flyer
  whatsapp: {
    display: '(11) 93957-3525',
    e164: '5511939573525',
    message: 'Olá, Paulo! Vim pela sua página e quero saber mais sobre a APVS.',
  },
  officialSite: 'https://www.apvs.org.br/',
  description:
    'Conheça a APVS, associação de proteção veicular, e fale com o Líder Regional Paulo Longo Jr. Cotação sem compromisso, atendimento próximo e explicação por escrito antes de assinar.',
  legal: {
    // CONFIRMAR: dados da consultoria responsável por esta página
    companyName: '[RAZÃO SOCIAL]',
    cnpj: '[00.000.000/0000-00]',
    email: '[E-MAIL]',
    year: 2026,
  },
  // Números institucionais. CONFIRMAR todos no site oficial / com a APVS antes de publicar.
  stats: [
    { value: '2008', label: 'no mercado', from: 1990, to: 2008, prefix: '', suffix: '' },
    { value: '+280 mil', label: 'associados', from: 0, to: 280, prefix: '+', suffix: ' mil' },
    { value: '+300', label: 'regionais', from: 0, to: 300, prefix: '+', suffix: '' },
  ],
  // CONFIRMAR cada item antes de publicar
  credibility: [
    'Mais de 280 mil associados',
    'Mais de 300 regionais pelo Brasil',
    'Regulamento por escrito, entregue antes de assinar',
  ],
  consentVersion: '2026-12-v1',
} as const;

export const whatsappUrl = (msg: string = site.whatsapp.message) =>
  `https://wa.me/${site.whatsapp.e164}?text=${encodeURIComponent(msg)}`;

export const faq = [
  {
    q: 'Como funciona o processo para me tornar associado?',
    a: 'Você preenche o formulário e o Líder Regional entra em contato para apresentar a APVS e entender o seu veículo. A cotação é sem compromisso: entrada, mensalidade e condições são explicadas por escrito antes de você assinar, e seguem o regulamento da associação.',
  },
  {
    q: 'A APVS é uma seguradora?',
    a: 'Não. A APVS é uma associação de proteção veicular e funciona por mutualismo (rateio): os associados dividem entre si os custos dos eventos previstos no regulamento. É um produto diferente do seguro, sem apólice nem prêmio, com regras próprias.',
  },
  {
    q: 'Quanto custa a proteção?',
    a: 'O valor depende do veículo (tabela FIPE), do uso e da cidade. Na cotação você vê entrada e mensalidade, sem compromisso, e tudo é apresentado por escrito antes da adesão.',
  },
  {
    q: 'Quais são os benefícios de fazer parte da associação?',
    a: 'Entre eles estão a proteção para eventos como roubo, furto, colisão e perda total, além de assistências como reboque 24h, conforme o plano contratado e o regulamento. Coberturas, limites e carências são explicados na cotação.',
  },
  {
    q: 'Há taxa de adesão?',
    a: 'Pode haver entrada ou taxa de adesão, conforme o regulamento e o plano escolhido. O valor é informado na cotação, por escrito, antes de você assinar.',
  },
  {
    q: 'Posso cancelar quando quiser?',
    a: 'As regras de cancelamento constam do regulamento da associação. Peça ao Líder Regional para explicar esse ponto antes de aderir e leia o documento com calma.',
  },
  {
    q: 'Como funciona o atendimento regional?',
    a: 'O Líder Regional é o seu ponto de contato: tira dúvidas antes de você decidir e acompanha as etapas da adesão, como a vistoria, até você passar a contar com os serviços do plano.',
  },
  {
    q: 'Como faço para receber mais informações?',
    a: 'Preencha o formulário desta página, chame no WhatsApp ou consulte o site oficial da APVS em apvs.org.br.',
  },
];
