/* ------------------------------------------------------------------
   SHOP SETTINGS. This is the only file you need to edit.

   ORDERS: paste your order link below to receive orders from the form.
           How to get it: see order-setup/README.md (about 5 minutes).
   PRICES: price: null  -> "Price on confirmation"
           price: 120   -> shows the price and adds up the order total
   VIDEOS: video: "assets/reels/visit.mp4"  or
           link:  "https://www.instagram.com/reel/XXXXXXXX/"
   ------------------------------------------------------------------ */
const SHOP = {
  orderLink: "",
  phone: "919872920952",
  phoneText: "98729 20952",
  instagram: "https://www.instagram.com/jdfarm__/",
};

const REELS = [
  { title: "Inside the hen house", image: "assets/reels/owner.webp", video: "", link: "" },
  { title: "Collecting the eggs", image: "assets/reels/floor.webp", video: "", link: "" },
  { title: "Students visit the farm", image: "assets/reels/visit.webp", video: "", link: "" },
];

const sizes = (...labels) => labels.map(label => ({ label, price: null }));

// Repeat delivery choices shown on the product and order pages
const OFTEN = ["Just once", "Every week", "Every 2 weeks", "Every month"];

const PRODUCTS = [
  {
    id: "eggs", name: "Desi Eggs", short: "Eggs", local: "ਦੇਸੀ ਅੰਡੇ", tone: "#ded8cc",
    line: "Free-range eggs from our own hens.",
    about: "Laid by the hens on our farm in Amritsar. Expect a natural mix of sizes and shell colours, from cream to deep brown.",
    sizes: sizes("6 eggs", "12 eggs", "30 eggs", "60 eggs", "120 eggs"),
    use: "Omelettes, anda curry, or a simple half fry.",
    keep: "Refrigerate. Wash just before use, not before storing.",
    good: "Shell colour depends on the hen. It says nothing about quality.",
  },
  {
    id: "honey", name: "Pure Honey", short: "Honey", local: "ਸ਼ੁੱਧ ਸ਼ਹਿਦ", tone: "#e0d2b8",
    line: "100% pure honey, nothing added.",
    about: "One ingredient. The colour and taste shift a little with the season and with what is in flower.",
    sizes: sizes("250 g", "500 g", "1 kg", "2 kg"),
    use: "On warm roti, over dahi, or in lukewarm water with lemon.",
    keep: "Keep the lid tight and store in a cupboard. Use a dry spoon.",
    good: "Pure honey can set in winter. Stand the jar in warm water to loosen it. Not for babies under one year.",
  },
  {
    id: "oil", name: "Mustard Oil", short: "Oil", local: "ਸਰ੍ਹੋਂ ਦਾ ਤੇਲ", tone: "#d6d5c0",
    line: "Sarson da tel for everyday cooking.",
    about: "Sharp when raw and mellow once heated, which is why it suits both pickles and tadka.",
    sizes: sizes("500 ml", "1 litre", "2 litre", "5 litre"),
    use: "Saag, achaar, pakore and tadka.",
    keep: "Close the bottle and keep it away from heat and sunlight.",
    good: "Heat the oil until the raw smell goes, lower the flame, then cook.",
  },
  {
    id: "ghee", name: "Bilona Desi Ghee", short: "Ghee", local: "ਬਿਲੋਨਾ ਦੇਸੀ ਘਿਓ", tone: "#e2dcc6",
    line: "Slow-made from churned curd.",
    about: "Milk is set into curd, the curd is churned for its butter, and the butter is simmered slowly into ghee.",
    sizes: sizes("250 g", "500 g", "1 kg", "2 kg"),
    use: "On dal, makki di roti, or in gajar da halwa.",
    keep: "Store in a cupboard with the lid on. Use a clean, dry spoon.",
    good: "A grainy texture is normal in cool weather. It melts smooth when warm.",
  },
  {
    id: "gulkand", name: "Rose Gulkand", short: "Gulkand", local: "ਗੁਲਕੰਦ", tone: "#e0c8c1",
    line: "Traditional rose petal preserve.",
    about: "Rose petals, layered with sweetness and left until they turn dark, soft and jammy.",
    sizes: sizes("250 g", "500 g", "1 kg"),
    use: "In cold milk, blended into lassi, or a spoon after dinner.",
    keep: "Keep the lid tight and use a dry spoon. Refrigerate in peak summer.",
    good: "It is a sweet preserve, so start with a small spoon.",
  },

  /* Boxes: several products in one order. "what" is what goes inside each size. */
  {
    id: "breakfast", box: true, name: "Breakfast Box", local: "", tone: "#dfd2b8",
    line: "Eggs, honey and ghee together.",
    about: "The three things most kitchens reach for in the morning, packed as one order.",
    sizes: [
      { label: "Small", what: "6 eggs, 250 g honey, 250 g ghee", price: null },
      { label: "Regular", what: "12 eggs, 500 g honey, 500 g ghee", price: null },
      { label: "Large", what: "30 eggs, 1 kg honey, 1 kg ghee", price: null },
    ],
    use: "Eggs with ghee on toast or paratha, honey over dahi.",
    keep: "Refrigerate the eggs. Keep honey and ghee in a cupboard.",
    good: "Want to swap something? Write it in the note when you order.",
  },
  {
    id: "kitchen", box: true, name: "Kitchen Box", local: "", tone: "#d6d3b8",
    line: "Mustard oil, ghee and gulkand.",
    about: "Oil for cooking, ghee for finishing, and gulkand for after dinner.",
    sizes: [
      { label: "Small", what: "500 ml oil, 250 g ghee, 250 g gulkand", price: null },
      { label: "Regular", what: "1 litre oil, 500 g ghee, 500 g gulkand", price: null },
      { label: "Large", what: "5 litre oil, 1 kg ghee, 1 kg gulkand", price: null },
    ],
    use: "Saag in mustard oil, ghee on top, gulkand in cold milk.",
    keep: "Keep everything in a cupboard, away from heat and sunlight.",
    good: "Want to swap something? Write it in the note when you order.",
  },
  {
    id: "family", box: true, name: "Family Box", local: "", tone: "#d3cdbd",
    line: "One of everything from the farm.",
    about: "All five products in one order. A good way to try the whole range, or to send as a gift.",
    sizes: [
      { label: "Small", what: "12 eggs, 500 ml oil, 250 g each of honey, ghee and gulkand", price: null },
      { label: "Regular", what: "30 eggs, 1 litre oil, 500 g each of honey, ghee and gulkand", price: null },
      { label: "Large", what: "60 eggs, 2 litre oil, 1 kg each of honey, ghee and gulkand", price: null },
    ],
    use: "Everything you need from breakfast to dessert.",
    keep: "Refrigerate the eggs. Keep the rest in a cupboard.",
    good: "Sending it as a gift? Add the message in the note.",
  },
];
