// DATA: packages-ഉം stations-ഉം. വിലകൾ ഇവിടെ മനഃപൂർവം ഇല്ല (public ആയി host ചെയ്യാൻ).
// tier = ആ package എത്ര premium ആണ് (1 → 5). ഹാളിന്റെ അലങ്കാരം ഇതനുസരിച്ച് കൂടും.
const PACKAGES = {
  ramadan: [
    { name: 'Iftar and ghabga', tier: 1, min: 50, items: ['Dates and cold drinks', 'Soup and slow-cooked mains', 'Ramadan sweets'] },
  ],
  corporate: [
    { name: 'Business lunch', tier: 1, min: 50, items: ['Salad bar', 'Two hot mains', 'Dessert'] },
    { name: 'Conference day', tier: 2, min: 50, items: ['Welcome coffee', 'Lunch buffet', 'Afternoon bites'] },
    { name: 'Product launch', tier: 3, min: 80, items: ['Canapes', 'Mocktails', 'Dessert table'], includes: ['gahwa'] },
    { name: 'Gala dinner', tier: 4, min: 100, items: ['Plated starters', 'Premium mains', 'Dessert table'], includes: ['gahwa', 'vip'] },
    { name: 'Annual celebration', tier: 5, min: 100, items: ['Premium mains', 'Live grill', 'Dessert stations'], includes: ['grill', 'gahwa', 'vip'] },
  ],
  majlis: [
    { name: 'Gahwa majlis', tier: 1, min: 30, items: ['Arabic coffee', 'Dates', 'Traditional sweets'], includes: ['gahwa'] },
    { name: 'Heritage majlis', tier: 2, min: 40, items: ['Balaleet and khanfaroosh', 'Luqaimat', 'Karak tea'], includes: ['gahwa'], heritage: true },
    { name: 'Dinner majlis', tier: 3, min: 50, items: ['Rice platters', 'Grilled meats', 'Umm Ali'], includes: ['gahwa', 'grill'] },
    { name: 'Grand majlis', tier: 4, min: 80, items: ['Whole lamb platters', 'Seafood', 'Sweets table'], includes: ['gahwa', 'grill'] },
    { name: 'Royal majlis', tier: 5, min: 100, items: ['Premium platters', 'Live grill', 'Sweets and fruit'], includes: ['gahwa', 'grill', 'vip'] },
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
