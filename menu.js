// Prix en FCFA. Les prix des plats et des suppléments sont des exemples.
// Braisage seul : tarifs de l’affiche de novembre 2023, à reconfirmer.
const restaurant = {
  whatsapp: '237691929442',
  maps: 'https://maps.app.goo.gl/yL2SfEuR45awej3h7',
  categories: [
    ['all', 'Tout', 'grid'],
    ['chicken', 'Poulet', 'chicken'],
    ['fish', 'Poissons', 'fish'],
    ['beef', 'Brochettes', 'skewer'],
    ['sausage', 'Saucisses', 'sausage'],
    ['side', 'Accompagnements', 'fries']
  ],
  dishes: [
    {
      id: 'poulet', category: 'chicken', name: 'Poulet braisé',
      description: 'Mariné aux épices, puis doré sur la braise. Servi avec sa sauce maison.',
      variants: [['Quart', 2000], ['Demi', 3500], ['Entier', 6500]]
    },
    {
      id: 'bar', category: 'fish', name: 'Bar braisé',
      description: 'Poisson entier aux herbes fraîches, oignons et citron vert.',
      variants: [['Moyen', 3500], ['Grand', 5000]]
    },
    {
      id: 'boeuf', category: 'beef', name: 'Brochettes de bœuf',
      description: 'Morceaux de bœuf grillés, poivrons et oignons légèrement caramélisés.',
      variants: [['3 pièces', 2000], ['6 pièces', 3800]]
    },
    {
      id: 'saucisses', category: 'sausage', name: 'Saucisses grillées',
      description: 'Saucisses artisanales saisies sur le gril, servies avec des oignons.',
      variants: [['2 pièces', 2000], ['4 pièces', 3800]]
    },
    {
      id: 'plantain', category: 'side', name: 'Plantain frit',
      description: 'Rondelles de plantain mûr, dorées et fondantes à cœur.',
      variants: [['Portion', 500]]
    },
    {
      id: 'frites', category: 'side', name: 'Frites de pommes',
      description: 'Pommes de terre coupées en bâtonnets et frites à la demande.',
      variants: [['Portion', 500]]
    }
  ],
  braisage: [
    {id: 'gril-poulet', name: 'Poulet', image: 'poulet', variants: [['Entier', 1500]]},
    {id: 'gril-carpe', name: 'Carpe', image: 'bar', variants: [['M1', 500], ['M2', 800], ['M3', 1000]]},
    {id: 'gril-bar', name: 'Bar', image: 'bar', variants: [['M1', 500], ['M2', 800], ['M3', 1000]]}
  ]
};
