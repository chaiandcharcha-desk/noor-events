// DATA: packages-ഉം stations-ഉം. വിലകൾ ഇവിടെ മനഃപൂർവം ഇല്ല (public ആയി host ചെയ്യാൻ).
// tier = ആ package എത്ര premium ആണ് (1 → 5). ഹാളിന്റെ അലങ്കാരം ഇതനുസരിച്ച് കൂടും.
const PACKAGES = {
  ramadan: [
    { name: 'Iftar and ghabga', tier: 1, min: 50, items: ['Dates and cold drinks', 'Soup and slow-cooked mains', 'Ramadan sweets'] },
  ],
  wedding: [
    { name: 'Silver', tier: 1, min: 50, items: ['Two rice dishes', 'Mixed grill', 'Dessert and fruit'] },
    { name: 'Heritage', tier: 2, min: 40, items: ['Traditional Gulf rice dishes', 'Seafood', 'Heritage sweets'], heritage: true },
    { name: 'Gold', tier: 3, min: 80, items: ['Soups and cold mezze', 'Lamb and chicken mains', 'Live grill'], includes: ['grill', 'gahwa'] },
    { name: 'Platinum', tier: 4, min: 100, items: ['Whole lamb', 'Live stations', 'Dessert table'], includes: ['grill', 'shawarma', 'gahwa', 'vip'] },
    { name: 'Royal', tier: 5, min: 100, items: ['Premium mains', 'Live grill', 'Extended salads and mezze'], includes: ['grill', 'gahwa', 'vip'] },
  ],
};

const EXTRAS = [
  { id: 'gahwa',    name: 'Arabic gahwa and dates' },
  { id: 'shawarma', name: 'Live shawarma' },
  { id: 'grill',    name: 'Live charcoal grill' },
  { id: 'waiters',  name: 'Four extra waiters' },
  { id: 'vip',      name: 'Gold VIP buffet setup' },
];
