/* =============================================================================
   HAK Plus — Blog content (D-533): the articles of blog.html and blog-article.html.
   SAMPLE COPY, written from facts already on the site; HAK supplies the real articles, which the
   blog module serves in production. The three newest are the ones on the homepage: keep their
   title, date, photo and summary the same as index.html.
   date: an article with a later date is not shown yet (scheduled publishing, BRD 11.1 WEB-114).
   body: trusted HTML; each h2 becomes an entry of "On this page". products: codes from catalogue.js.
   ============================================================================= */
window.HK_BLOG = {
  topics: {
    occasions: 'Occasions and events',
    branding: 'Branding and printing',
    sustainable: 'Sustainable gifting',
    planning: 'Planning and ordering',
  },
  posts: [
    {
      slug: 'ramadan-eid-employee-gifts', topic: 'occasions', date: '2026-11-12',
      title: 'Planning employee gifts for Ramadan and Eid',
      text: 'How to choose thoughtful, culturally appropriate gifts for your teams, and how far ahead to plan so branded sets arrive on time.',
      img: 'assets/images/blog/ramadan-eid-employee-gifts.webp', w: 1000, h: 1000,
      products: ['HK474', 'HK533', 'HK91', 'HK296'],
      body: `
        <p>A Ramadan or Eid gift is a way to thank your team at a time that matters to many of them. The best ones are simple, useful and easy to share at home. They also arrive on time, which takes more planning than most companies expect.</p>
        <h2>Start with the date</h2>
        <p>Ramadan and Eid follow the lunar calendar, so they move about eleven days earlier each year. Ramadan 2027 is expected in the first half of February, subject to the moon sighting. Work back from the day you want to hand out the gifts, not from the first day of the month.</p>
        <ul>
          <li><strong>Choose the gift</strong> and agree the budget and the number of people.</li>
          <li><strong>Prepare the artwork</strong> and approve the proof.</li>
          <li><strong>Allow for production and delivery.</strong> The lead time is confirmed with each order.</li>
          <li><strong>Keep a few days spare</strong> for packing and handing out the gifts.</li>
        </ul>
        <h2>Choose gifts that suit everyone</h2>
        <p>Teams in the UAE are diverse, so a gift should work for colleagues who are fasting and for those who are not. Everyday items are a safe choice: a thermal bottle or tumbler, a notebook and pen, or a small set in a gift box.</p>
        <p>Dates and sweets are a welcome addition. Check the ingredients, and avoid anything that contains alcohol or gelatine that is not halal.</p>
        <h2>Keep the branding quiet</h2>
        <p>This is a personal gift, so a small logo works better than a large one. Engraving on a bottle or a tone-on-tone mark on a notebook looks considered and lasts. A short greeting on the card can carry the message instead of the product.</p>
        <h2>Plan for different locations</h2>
        <p>If your teams work at several sites, decide early whether the gifts go to one address or to each office. Give every site a contact person and a delivery date, and count new joiners before you confirm the quantity.</p>`,
    },
    {
      slug: 'choose-printing-method', topic: 'branding', date: '2026-10-28',
      title: 'How to choose the right printing method',
      text: 'Laser engraving, embroidery, screen, pad, UV or heat transfer: a quick guide to matching the method to the product.',
      img: 'assets/images/blog/choose-printing-method.webp', w: 1000, h: 1000,
      products: ['HK91', 'HK317', 'HAK-TS001', 'HK0052'],
      body: `
        <p>The same logo can look very different on a steel bottle, a cotton bag and a cap. The material decides which methods are possible, and your artwork decides which of them will look best.</p>
        <h2>The six methods at a glance</h2>
        <div class="hk-tiers-wrap" tabindex="0" role="region" aria-label="Printing methods compared">
          <table class="hk-tiers hk-tiers--static">
            <thead><tr><th scope="col">Method</th><th scope="col">Works well on</th><th scope="col">The result</th></tr></thead>
            <tbody>
              <tr><th scope="row">Laser engraving</th><td>Metal bottles, pens and power banks</td><td>A permanent mark in one tone</td></tr>
              <tr><th scope="row">Embroidery</th><td>Caps, polos, bags and jackets</td><td>A raised, stitched logo</td></tr>
              <tr><th scope="row">Screen printing</th><td>Tote bags, <span style="white-space:nowrap">T-shirts</span> and paper bags</td><td>Solid, strong colours</td></tr>
              <tr><th scope="row">Pad printing</th><td>Pens, stress balls and USB drives</td><td>Small prints on curved surfaces</td></tr>
              <tr><th scope="row">UV printing</th><td>Notebooks, gift boxes and phone accessories</td><td>Full colour on hard surfaces</td></tr>
              <tr><th scope="row">Heat transfer</th><td><span style="white-space:nowrap">T-shirts</span>, lanyards and sportswear</td><td>Full colour on fabric</td></tr>
            </tbody>
          </table>
        </div>
        <h2>Start with the product</h2>
        <p>Each product page lists the methods available for that item, so you only see options that suit its material. If two methods are possible, think about how the item will be used. Engraving does not wear off a bottle that is washed every day. Embroidery holds its shape on a cap.</p>
        <h2>Then look at your logo</h2>
        <ul>
          <li><strong>One or two solid colours:</strong> screen or pad printing keeps them clean.</li>
          <li><strong>Gradients or photos:</strong> choose UV printing or heat transfer.</li>
          <li><strong>Very fine lines or small text:</strong> avoid embroidery, which needs thicker shapes.</li>
          <li><strong>No colour needed:</strong> engraving gives a quiet, premium look.</li>
        </ul>
        <h2>Ask for a proof</h2>
        <p>A proof shows the size and position of your logo before production starts. Check the spelling, the spacing and the colours, and ask a colleague to look at it too. Production begins only after you approve the artwork.</p>`,
    },
    {
      slug: 'eco-friendly-gifts', topic: 'sustainable', date: '2026-10-09',
      title: 'Eco-friendly gifts your clients will keep',
      text: 'Bamboo, cork, jute and recycled materials that look premium, last longer and reflect your sustainability commitments.',
      img: 'assets/images/blog/eco-friendly-gifts.webp', w: 1000, h: 1000,
      products: ['HK0432', 'HK0107', 'HK0443', 'HK530'],
      body: `
        <p>The most sustainable gift is one that gets used. A bottle on someone’s desk for three years does more for your brand, and wastes less, than a box of items that goes in a drawer.</p>
        <h2>Choose for daily use</h2>
        <p>Picture where the gift will be in a month. Bottles, notebooks, bags and chargers all earn a place in a working day. If you cannot say when the person would use it, choose something else.</p>
        <h2>Look at the material</h2>
        <ul>
          <li><strong>Bamboo and cork</strong> have a natural finish that suits desk items, notebooks and lids.</li>
          <li><strong>Jute and cotton</strong> make strong bags that replace single-use ones.</li>
          <li><strong>Recycled steel and RPET</strong> give existing material a second life.</li>
        </ul>
        <p>Products made from natural or recycled materials carry a green icon on their picture, so you can find them quickly while you browse.</p>
        <h2>Brand it for the long term</h2>
        <p>People keep things that look good. Use a small logo, skip the date or the campaign line, and pick a method that lasts. Engraving works well on bamboo and steel, and screen printing suits cotton and jute.</p>
        <h2>Pack less</h2>
        <p>Ask whether each item needs its own box. A cotton bag can be the packaging and part of the gift at the same time.</p>
        <h2>Say only what you can show</h2>
        <p>If you mention the material in your message, name it: “a notebook with a cork cover” is clearer and more honest than “a green gift”.</p>`,
    },
    {
      slug: 'employee-welcome-kits', topic: 'planning', date: '2026-09-22',
      title: 'What to put in an employee welcome kit',
      text: 'A short list of useful items for a new colleague’s first day, and how to keep the kit easy to reorder.',
      img: 'assets/images/gifting/employee-gifting.webp', w: 1200, h: 800,
      products: ['HK0426', 'HK296', 'HK0472', 'HAK-LY001'],
      body: `
        <p>A welcome kit tells a new colleague that you were expecting them. It does not have to be large. Four or five useful items, packed neatly and ready on the desk, are enough.</p>
        <h2>Begin with the first day</h2>
        <p>Think about what someone needs between arriving and going home: a lanyard for their access card, a notebook and pen for the first meetings, and a bottle or tumbler for the desk. These are the core of most kits.</p>
        <h2>Add one item they will keep</h2>
        <p>One better item makes the kit memorable. A backpack, an organiser or a wireless charger is useful outside the office as well, so your brand travels further.</p>
        <h2>Make it easy to reorder</h2>
        <ul>
          <li><strong>Choose items that are not seasonal,</strong> so every joiner receives the same kit.</li>
          <li><strong>Avoid names and dates</strong> on the products. Put them on the card instead.</li>
          <li><strong>Keep sizes out of the kit</strong> where you can, or order T-shirts separately once you know the size.</li>
          <li><strong>Hold a small stock</strong> and reorder before it runs out.</li>
        </ul>
        <h2>Think about people who work remotely</h2>
        <p>Choose items that travel well and pack flat. Confirm the delivery address before the start date, and plan for the kit to arrive a day or two early.</p>`,
    },
    {
      slug: 'exhibition-giveaways', topic: 'occasions', date: '2026-09-08',
      title: 'Choosing giveaways for exhibitions and trade shows',
      text: 'What to hand out at your stand, what to keep for meetings, and how to estimate the quantity.',
      img: 'assets/images/events/exhibitions-and-trade-shows.webp', w: 1200, h: 800,
      products: ['HK0052', 'HAK-LY001', 'HK0459', 'HK0516'],
      body: `
        <p>Visitors at an exhibition collect a lot in one day and carry most of it home. The items they keep are light, useful and easy to recognise a week later.</p>
        <h2>Plan two levels of gift</h2>
        <p>Use a small item for everyone who stops at the stand, such as a pen or a keychain. Keep something better for people who sit down with you, such as a notebook or a bottle. Your team then always has the right thing to offer.</p>
        <h2>Give something useful on the day</h2>
        <p>A tote bag is often the most visible item in the hall, because visitors fill it and carry it past every other stand. Lanyards work in the same way for your own team and for events you host.</p>
        <h2>Estimate the quantity</h2>
        <ul>
          <li>Ask the organiser for the expected number of visitors per day.</li>
          <li>Estimate how many your team can speak to in an hour, then multiply by the opening hours.</li>
          <li>Count the booked meetings separately for the better gift.</li>
          <li>Choose items without a date, so you can use what is left at the next event.</li>
        </ul>
        <h2>Help people remember you</h2>
        <p>Print your website next to the logo, and keep the design simple enough to read at a glance. Check the delivery rules of the venue as well, as many accept goods only on certain days.</p>`,
    },
    {
      slug: 'prepare-logo-for-printing', topic: 'branding', date: '2026-08-25',
      title: 'How to prepare your logo for printing',
      text: 'The file types, colours and checks that help your artwork go to print without delays.',
      img: 'assets/images/banners/hero-v2-2.webp', w: 1487, h: 1058,
      products: ['HAK-TS001', 'HK394', 'HK295', 'HK317'],
      body: `
        <p>Most artwork delays come from the file, not from the printing. A few checks before you upload your logo save a round of emails later.</p>
        <h2>Send the right file</h2>
        <p>A vector file is the best choice, because it stays sharp at any size. This is usually an AI, EPS or PDF file from the designer who made your logo. If you only have a PNG or JPG, send the largest version you can find.</p>
        <h2>Check the colours</h2>
        <p>Screens show colours differently from ink, thread and metal. If your brand has Pantone references, include them. Ask for a one-colour version of the logo too, as engraving and some prints use a single tone.</p>
        <h2>Keep small details readable</h2>
        <ul>
          <li>Remove a tagline that becomes too small to read on a pen or a keychain.</li>
          <li>Leave clear space around the logo.</li>
          <li>Convert text to outlines, so the font cannot change.</li>
          <li>Use a light version of the logo on dark products.</li>
        </ul>
        <h2>Review the proof with care</h2>
        <p>Look at the position, the size in centimetres and the spelling. Print the proof at full size if you can. Once you approve it, production starts from that version.</p>`,
    },
    {
      slug: 'year-end-client-gifts', topic: 'occasions', date: '2026-08-11',
      title: 'Year-end gifts for clients and partners',
      text: 'How to thank the people you work with, from the gift and the message to the timing.',
      img: 'assets/images/gifting/client-and-partner-gifting.webp', w: 1200, h: 800,
      products: ['HK533', 'HK534', 'HK0511', 'HK0472'],
      body: `
        <p>A year-end gift closes the year on a personal note. It works best when it feels chosen for the person, and when it arrives before everyone leaves for the holidays.</p>
        <h2>Group your list first</h2>
        <p>Sort clients and partners into two or three groups and choose one gift for each. This keeps the budget clear and the order simple, and nobody receives something that looks out of place.</p>
        <h2>Check the gift policy</h2>
        <p>Many companies limit the value of gifts their employees may accept, and some do not allow them at all. A quick question to your contact avoids an awkward return. A gift that the whole team can share is often a good alternative.</p>
        <h2>Let the message do the work</h2>
        <p>Mention one thing you achieved together this year. Two sentences signed by a person they know mean more than a printed card with a logo.</p>
        <h2>Mind the calendar</h2>
        <ul>
          <li>Confirm the list and the addresses in October.</li>
          <li>Approve the artwork and the packaging in early November.</li>
          <li>Aim for delivery in the first half of December, when people are still at their desks.</li>
        </ul>
        <p>If you miss the date, a New Year gift in January is a good choice, and it stands out more.</p>`,
    },
    {
      slug: 'samples-before-bulk-orders', topic: 'planning', date: '2026-07-21',
      title: 'Why you should see a sample before a bulk order',
      text: 'What to check when the sample arrives, and how it helps you decide with your team.',
      img: 'assets/images/banners/hero-desk-set.webp', w: 1600, h: 1200,
      products: ['HK466', 'HK394', 'HK0446', 'HK91'],
      body: `
        <p>A photo shows the shape and the colour of a product. It cannot show the weight, the finish or how the lid closes. When you plan to order hundreds of pieces, it is worth holding one first.</p>
        <h2>What to check</h2>
        <ul>
          <li><strong>Size and weight:</strong> does it fit a bag, a desk or a car cup holder?</li>
          <li><strong>Finish:</strong> is the colour close to your brand, and does the surface mark easily?</li>
          <li><strong>Use:</strong> open it, close it, write with it and fill it.</li>
          <li><strong>Space for your logo:</strong> is the print area large enough for your artwork?</li>
        </ul>
        <h2>Compare two or three options</h2>
        <p>Seeing products side by side makes the decision quicker, above all when several people need to agree. Put the samples on a table, let everyone choose a favourite and note the reasons.</p>
        <h2>How samples work at HAK Plus</h2>
        <p>You can put several products in one <a class="hk-link" href="sample-kit.html">sample kit</a>. The samples are unbranded, so you judge the product itself. The proof then shows how your logo will look on it.</p>
        <h2>Leave time for it</h2>
        <p>Add the sample to your plan at the start. If the date is close, choose a product your company has ordered before, or ask our team what they suggest.</p>`,
    },
    {
      slug: 'sustainable-materials-explained', topic: 'sustainable', date: '2026-06-30',
      title: 'Cork, bamboo, jute and RPET explained',
      text: 'Where these materials come from, what they feel like and which products suit them.',
      img: 'assets/images/banners/custom-gift-box.webp', w: 800, h: 600,
      products: ['HK474', 'HK0471', 'HK0047', 'HK530'],
      body: `
        <p>You will see the same few materials on many sustainable products. Knowing what each one is makes it easier to choose, and to explain your choice to the person who receives the gift.</p>
        <h2>Cork</h2>
        <p>Cork is the bark of the cork oak. It is harvested without cutting down the tree, and the bark grows back. It is light, warm to the touch and slightly different on every piece. You will find it on notebooks, mugs and tumblers.</p>
        <h2>Bamboo</h2>
        <p>Bamboo is a fast-growing grass with a smooth, hard surface. It suits desk items, lids and chargers, and it takes engraving well. Keep it dry, as it does not like long contact with water.</p>
        <h2>Jute and cotton</h2>
        <p>Jute is a strong plant fibre with a natural, rough look. Cotton is softer and gives a cleaner print. Many bags combine the two: jute for strength and cotton for the area with your logo.</p>
        <h2>RPET</h2>
        <p>RPET is recycled PET, the plastic used for drinks bottles. It is spun into a fabric that looks and feels like polyester, which makes it a good material for sleeves, bags and lanyards.</p>
        <h2>Which one should you choose?</h2>
        <p>Start with the use, then the look. For a desk, choose cork or bamboo. For a bag that is carried every day, choose jute, cotton or RPET. If you are not sure, <a class="hk-link" href="contact.html">contact our team</a> and tell us who the gift is for.</p>`,
    },
  ],
};
