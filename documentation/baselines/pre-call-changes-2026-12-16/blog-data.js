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
    {
      slug: 'uae-national-day-gifts', topic: 'occasions', date: '2026-06-09',
      title: 'Gift ideas for Eid Al Etihad',
      text: 'How to mark the UAE National Day with gifts people use long after the celebration.',
      img: 'assets/images/occasions/eid-al-etihad.webp', w: 1000, h: 750,
      products: ['HK317', 'HK91', 'HK0052', 'HK295'],
      body: `
        <p>Eid Al Etihad falls on 2 and 3 December, and many companies mark it with their teams and clients. A good gift joins the celebration and stays useful in January.</p>
        <h2>Use the colours with care</h2>
        <p>Red, green, white and black are easy to recognise, so a small touch is enough. A bottle in one of the colours or a ribbon on the box often looks better than a product covered in all four.</p>
        <h2>Pick items for the day itself</h2>
        <ul>
          <li><strong>For an office celebration:</strong> caps, T-shirts and mugs.</li>
          <li><strong>For an outdoor event:</strong> bottles, caps and cotton bags.</li>
          <li><strong>For clients:</strong> a notebook and pen set with a short greeting.</li>
        </ul>
        <h2>Respect the national symbols</h2>
        <p>Official emblems and the flag have rules for their use. Check what is allowed before you add them to a product, or keep to your own logo and the colours.</p>
        <h2>Order early</h2>
        <p>Many companies order for the same two days. Confirm the quantity and the artwork in October, so there is time for the proof and for delivery.</p>`,
    },
    {
      slug: 'gift-budget-per-person', topic: 'planning', date: '2026-05-26',
      title: 'How to set a budget for corporate gifts',
      text: 'Decide what to spend per person, and what else to include before you ask for approval.',
      img: 'assets/images/events/corporate-meetings.webp', w: 1200, h: 800,
      products: ['HK0459', 'HK0107', 'HK296', 'HK0426'],
      body: `
        <p>A clear budget makes every later decision easier. It tells you which products to look at, and it avoids the surprise of extra costs at the end.</p>
        <h2>Work from the person, not the total</h2>
        <p>Start with the amount you want to spend on each person and multiply it by the number of people. If the total is too high, reduce the number of items in the gift before you reduce their quality.</p>
        <h2>Count the full cost</h2>
        <ul>
          <li><strong>Product:</strong> the price usually changes with the quantity.</li>
          <li><strong>Branding:</strong> the method, the number of colours and the number of positions.</li>
          <li><strong>Packaging:</strong> a standard box, a gift box or a bag.</li>
          <li><strong>Delivery:</strong> one address or several.</li>
          <li><strong>VAT</strong> and a few spare pieces.</li>
        </ul>
        <h2>Compare quantities</h2>
        <p>Check the price at the next quantity level before you confirm. If you give gifts several times a year, one larger order without a date on the product can be the better choice.</p>
        <h2>Ask for a written quotation</h2>
        <p>A quotation shows each cost on its own line, so your finance team can approve it without questions. Give us the quantity, the date and your artwork, and the quotation will be more precise.</p>`,
    },
    {
      slug: 'embroidery-or-print', topic: 'branding', date: '2026-05-12',
      title: 'Embroidery or print for your uniforms?',
      text: 'The difference in look, feel and care, and which one suits polos, caps and T-shirts.',
      img: 'assets/images/printing/method-embroidery.webp', w: 504, h: 504,
      products: ['HK317', 'HAK-TS002', 'HAK-TS007', 'HK0426'],
      body: `
        <p>Both methods put your logo on clothing, but they look and feel different. The garment, the logo and how often the item is washed will help you decide.</p>
        <h2>When embroidery fits</h2>
        <p>Embroidery is stitched into the fabric, so it has a raised, formal look. It suits thicker materials: polos, caps, jackets and bags. Simple logos with clear shapes work best.</p>
        <h2>When print fits</h2>
        <p>Print lies flat and can show small details, gradients and large designs. It is the usual choice for T-shirts, because heavy stitching can pull on a thin fabric.</p>
        <h2>Compare the two</h2>
        <ul>
          <li><strong>Small text:</strong> print keeps it readable.</li>
          <li><strong>Large designs on the back:</strong> print stays light and comfortable.</li>
          <li><strong>A logo on the chest of a polo:</strong> embroidery looks smart and lasts well.</li>
          <li><strong>Caps:</strong> embroidery follows the shape of the front panel.</li>
        </ul>
        <h2>Mix them in one uniform</h2>
        <p>You can use both. Many teams wear an embroidered polo at work and a printed T-shirt at events. Use the same logo version and the same colours, so the pieces belong together.</p>`,
    },
    {
      slug: 'gift-packaging-less-waste', topic: 'sustainable', date: '2026-04-28',
      title: 'Gift packaging that creates less waste',
      text: 'Simple ways to present a gift well with less paper, plastic and empty space.',
      img: 'assets/images/banners/hero-navy-gift-set.webp', w: 1484, h: 1060,
      products: ['HK0047', 'HK0049', 'HK533', 'HK0052'],
      body: `
        <p>Packaging is the first thing people see and the first thing they throw away. A few choices keep the moment of opening special and the bin emptier.</p>
        <h2>Make the packaging part of the gift</h2>
        <p>A cotton or jute bag replaces both the box and the wrapping, and people use it again. A solid gift box can be kept for documents, cables or keepsakes.</p>
        <h2>Choose the right size</h2>
        <p>A box that is too large needs filling. Ask for a size that fits the set, so the items stay in place without plastic inserts. Smaller boxes also take less space in delivery.</p>
        <h2>Keep to one material</h2>
        <ul>
          <li>Paper and card are easy to recycle when they have no plastic film.</li>
          <li>A paper band or a cotton ribbon can replace a full sleeve.</li>
          <li>Shredded paper protects an item as well as foam does in most cases.</li>
        </ul>
        <h2>Deliver together</h2>
        <p>If the gifts go to one office, ask whether the items can travel in one carton and be packed into bags on site. This works well for events, where gifts are handed out the same day.</p>`,
    },
    {
      slug: 'employee-recognition-gifts', topic: 'occasions', date: '2026-04-14',
      title: 'Recognition gifts for work anniversaries',
      text: 'How to thank people for their years with you, in a way that feels personal and fair.',
      img: 'assets/images/events/corporate-anniversaries.webp', w: 1200, h: 800,
      products: ['HK533', 'HK394', 'HK0472', 'HK494'],
      body: `
        <p>A work anniversary is a good reason to say thank you. The gift matters less than the care behind it, but the right item helps people remember the day.</p>
        <h2>Agree on the milestones</h2>
        <p>Decide which years you mark, such as one, five and ten, and choose one gift for each. When everyone receives the same gift for the same milestone, the programme is fair and easy to run.</p>
        <h2>Make it personal</h2>
        <p>A name engraved on a pen or a notebook turns a standard product into a personal one. Check the spelling with the person’s manager before you approve the artwork.</p>
        <h2>Let the manager give it</h2>
        <p>A gift left on a desk says little. A few words from the manager in front of the team say much more. Add a card that mentions one real achievement.</p>
        <h2>Plan for the whole year</h2>
        <ul>
          <li>List the anniversaries for the next twelve months.</li>
          <li>Order the products once, without names.</li>
          <li>Send the names in groups, for example every three months.</li>
        </ul>`,
    },
    {
      slug: 'conference-gifts-and-lanyards', topic: 'planning', date: '2026-03-24',
      title: 'A checklist for conference gifts and lanyards',
      text: 'What to order, what to print and when to confirm it, so everything is ready at registration.',
      img: 'assets/images/events/conferences-and-seminars.webp', w: 1200, h: 800,
      products: ['HAK-LY001', 'HK0107', 'HK0459', 'HK0052'],
      body: `
        <p>Conference items are needed on one morning, all at once. A short checklist keeps the order on track while you are busy with speakers and rooms.</p>
        <h2>The basic set</h2>
        <ul>
          <li><strong>Lanyards and badges</strong> for guests, speakers and staff.</li>
          <li><strong>A notebook and pen</strong> for the sessions.</li>
          <li><strong>A bag</strong> that holds the programme and everything else.</li>
          <li><strong>A bottle</strong> if the venue has water stations.</li>
        </ul>
        <h2>Use colour to help people</h2>
        <p>Different lanyard colours show at a glance who is a guest, a speaker or a member of staff. Keep the print the same, so they still look like one set.</p>
        <h2>Leave the date off most items</h2>
        <p>A date suits the lanyard. Bags, pens and notebooks without a date can be used at your next event, so nothing is wasted if fewer people come.</p>
        <h2>Prepare the handover</h2>
        <p>Ask the venue when it accepts deliveries and where the boxes can be stored. Number the cartons and write the contents on the outside. Pack the bags the day before, not on the morning of the event.</p>`,
    },
  ],
};
