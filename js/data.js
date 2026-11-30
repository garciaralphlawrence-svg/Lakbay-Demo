/* Lakbay demo — catalog + sample-data generator (all SAMPLE data, no real bookings). */
(function () {
  'use strict';

  const DESTINATIONS = [
    { key: 'boracay', name: 'Boracay', country: 'Philippines', img: 'boracay' },
    { key: 'elnido', name: 'El Nido', country: 'Philippines', img: 'elnido' },
    { key: 'coron', name: 'Coron', country: 'Philippines', img: 'coron' },
    { key: 'cebu', name: 'Cebu', country: 'Philippines', img: 'cebu' },
    { key: 'bohol', name: 'Bohol', country: 'Philippines', img: 'bohol' },
    { key: 'siargao', name: 'Siargao', country: 'Philippines', img: 'siargao' },
    { key: 'manila', name: 'Manila', country: 'Philippines', img: 'manila' },
    { key: 'tagaytay', name: 'Tagaytay', country: 'Philippines', img: 'tagaytay' },
    { key: 'vigan', name: 'Vigan', country: 'Philippines', img: 'vigan' },
    { key: 'banaue', name: 'Banaue', country: 'Philippines', img: 'banaue' },
    { key: 'clark', name: 'Clark', country: 'Philippines', img: 'hotairballoon' },
    { key: 'batangas', name: 'Batangas', country: 'Philippines', img: 'diving' },
    { key: 'tokyo', name: 'Tokyo', country: 'Japan', img: 'tokyo' },
    { key: 'kyoto', name: 'Kyoto', country: 'Japan', img: 'kyoto' },
    { key: 'osaka', name: 'Osaka', country: 'Japan', img: 'osaka' },
    { key: 'seoul', name: 'Seoul', country: 'South Korea', img: 'seoul' },
    { key: 'singapore', name: 'Singapore', country: 'Singapore', img: 'singapore' },
    { key: 'bangkok', name: 'Bangkok', country: 'Thailand', img: 'bangkok' },
    { key: 'phuket', name: 'Phuket', country: 'Thailand', img: 'phiphi' },
    { key: 'hongkong', name: 'Hong Kong', country: 'Hong Kong', img: 'hongkong' },
    { key: 'taipei', name: 'Taipei', country: 'Taiwan', img: 'taipei' },
    { key: 'bali', name: 'Bali', country: 'Indonesia', img: 'bali' }
  ];

  const CATEGORIES = [
    { key: 'tours', name: 'Tours', icon: 'map' },
    { key: 'water', name: 'Island & water', icon: 'wave' },
    { key: 'attractions', name: 'Attractions', icon: 'ticket' },
    { key: 'food', name: 'Food trips', icon: 'food' },
    { key: 'adventure', name: 'Adventure', icon: 'peak' },
    { key: 'wellness', name: 'Spa & wellness', icon: 'leaf' },
    { key: 'transport', name: 'Transfers', icon: 'car' },
    { key: 'connectivity', name: 'SIM & eSIM', icon: 'signal' }
  ];

  // [id, title, dest, category, img, price, oldPrice, duration, summary, highlights, gallery, badge]
  const P = [
    ['boracay-island-hopping', 'Boracay Island Hopping with Seafood Lunch', 'boracay', 'water', 'boracay', 1450, 1800, '4 hours', 'Hop between Crystal Cove, Crocodile Island and Puka Beach, snorkel in clear water, then sit down to a grilled seafood lunch on the boat.', ['Visit 3 islands in one trip', 'Snorkel gear and life vest included', 'Grilled seafood lunch on board'], ['boracay', 'snorkel', 'ferry'], 'Best seller'],
    ['boracay-sunset-sailing', 'Boracay Sunset Paraw Sailing', 'boracay', 'water', 'ferry', 900, null, '1 hour', 'Ride a traditional paraw sailboat along White Beach as the sun goes down. The best photo spot on the island.', ['Traditional outrigger sailboat', 'Golden-hour timing', 'Small groups, max 8'], ['ferry', 'boracay'], null],
    ['elnido-tour-a', 'El Nido Tour A: Big & Small Lagoon', 'elnido', 'water', 'elnido', 1400, 1650, '8 hours', 'The classic El Nido day: kayak into the Big and Small Lagoons, swim at Secret Lagoon and eat lunch on a white-sand beach.', ['Kayak inside the Small Lagoon', 'Buffet lunch on the beach', 'Environmental fee guidance'], ['elnido', 'kayak', 'snorkel'], 'Best seller'],
    ['elnido-kayak-private', 'El Nido Private Lagoon Kayak Day', 'elnido', 'adventure', 'kayak', 3900, null, '6 hours', 'Your own boat and guide. Leave before the crowds and paddle the lagoons while they are still quiet.', ['Private boat for your group', 'Early start, fewer crowds', 'Kayak, snorkel gear and lunch'], ['kayak', 'elnido'], 'New'],
    ['coron-ultimate', 'Coron Ultimate Tour: Kayangan Lake & Twin Lagoon', 'coron', 'water', 'coron', 1800, 2100, '8 hours', 'See the famous Kayangan Lake viewpoint, swim between the Twin Lagoons and snorkel over a coral garden.', ['Kayangan Lake viewpoint', 'Twin Lagoon swim', 'Lunch and entrance fees included'], ['coron', 'snorkel', 'ferry'], null],
    ['kawasan-canyoneering', 'Kawasan Falls Canyoneering from Moalboal', 'cebu', 'adventure', 'cebu', 2300, 2600, '5 hours', 'Jump, slide and swim down the Badian canyon and finish at the turquoise Kawasan Falls. Guides and gear included.', ['Cliff jumps you can skip if you like', 'Helmet, vest and aqua shoes', 'Certified local guides'], ['cebu', 'snorkel'], 'Best seller'],
    ['oslob-whale-shark', 'Oslob Whale Shark Watching & Tumalog Falls', 'cebu', 'water', 'oslob', 2950, 3300, '12 hours', 'Early pickup from Cebu City, swim near whale sharks with a briefing on responsible viewing, then cool off at Tumalog Falls.', ['Hotel pickup in Cebu City', 'Responsible-viewing briefing', 'Tumalog Falls side trip'], ['oslob', 'cebu'], null],
    ['moalboal-sardine-run', 'Moalboal Sardine Run Snorkeling', 'cebu', 'water', 'snorkel', 1200, null, '3 hours', 'Snorkel a few metres from shore into a wall of millions of sardines, then look for sea turtles at Panagsama.', ['Sardine run right off the beach', 'Turtle spotting', 'Underwater photos'], ['snorkel', 'diving'], null],
    ['bohol-countryside', 'Bohol Countryside Tour: Chocolate Hills & Loboc River', 'bohol', 'tours', 'bohol', 2500, 2900, '9 hours', 'Chocolate Hills viewpoint, a river cruise lunch on the Loboc, the tarsier sanctuary and Baclayon Church in one comfortable day.', ['Chocolate Hills viewpoint', 'Loboc River lunch cruise', 'Private air-con van'], ['bohol', 'ferry'], 'Best seller'],
    ['siargao-island-hopping', 'Siargao Island Hopping: Naked, Daku & Guyam', 'siargao', 'water', 'siargao', 1500, 1700, '6 hours', 'Three islands, one boat. Sandbar swim at Naked Island, grilled lunch on Daku and a coconut break on Guyam.', ['Three islands', 'Grilled lunch on Daku', 'Shared or private boat'], ['siargao', 'ferry'], null],
    ['siargao-surf-lesson', 'Siargao Surf Lesson at Cloud 9', 'siargao', 'adventure', 'siargao', 1000, null, '2 hours', 'Learn to stand up on a board with a local coach. Board rental and rash guard included.', ['1-on-1 or small group', 'Board and rash guard', 'Beginners welcome'], ['siargao'], null],
    ['intramuros-walking', 'Intramuros Walking Tour with Calesa Ride', 'manila', 'tours', 'manila', 1200, null, '3 hours', 'Walk the old walled city with a storyteller guide: Fort Santiago, San Agustin Church and a short calesa ride.', ['Fort Santiago entrance', 'Calesa (horse carriage) ride', 'History told in plain words'], ['manila', 'vigan'], null],
    ['binondo-food-crawl', 'Binondo Food Crawl: The World\'s Oldest Chinatown', 'manila', 'food', 'foodtour', 1950, 2200, '3.5 hours', 'Eat your way through Binondo: dumplings, hopia, fried siopao and kiamoy. Come hungry — that counts as lunch.', ['8 tastings included', 'Local food guide', 'Small groups of up to 10'], ['foodtour', 'manila'], 'Best seller'],
    ['manila-jeepney-tour', 'Manila Jeepney Art & City Tour', 'manila', 'tours', 'jeepney', 1600, null, '4 hours', 'Ride a decorated jeepney through Manila\'s landmarks and learn how this icon of Filipino transport is built.', ['Private jeepney ride', 'Rizal Park & Quiapo', 'Merienda stop'], ['jeepney', 'manila'], null],
    ['tagaytay-day-trip', 'Tagaytay Day Trip with Taal Volcano View', 'tagaytay', 'tours', 'tagaytay', 2800, 3200, '10 hours', 'Escape the city: Taal Volcano viewpoint, a bulalo lunch, Sky Ranch and a pasalubong stop. Pickup from Metro Manila.', ['Metro Manila pickup', 'Bulalo lunch included', 'Taal viewpoint'], ['tagaytay'], null],
    ['vigan-heritage', 'Vigan Heritage Walk & Calesa Ride', 'vigan', 'tours', 'vigan', 1700, null, '4 hours', 'Cobblestone Calle Crisologo, a pottery workshop and an evening at the dancing fountain.', ['Calle Crisologo', 'Burnay pottery workshop', 'Dancing fountain show'], ['vigan', 'manila'], null],
    ['batad-trek', 'Batad Rice Terraces Guided Trek', 'banaue', 'adventure', 'banaue', 2200, null, '7 hours', 'Trek down into the amphitheatre-shaped Batad terraces and swim at Tappiya Falls with a local Ifugao guide.', ['Local Ifugao guide', 'Tappiya Falls swim', 'Packed lunch'], ['banaue'], null],
    ['clark-hot-air-balloon', 'Hot Air Balloon Ride over Clark (Seasonal)', 'clark', 'adventure', 'hotairballoon', 9500, 11000, '1 hour flight', 'Float above Pampanga at sunrise with a licensed pilot. Weather-dependent; full refund if the flight is cancelled.', ['Sunrise flight', 'Licensed pilot', 'Full refund if weather cancels'], ['hotairballoon'], 'Limited'],
    ['anilao-discover-scuba', 'Anilao Discover Scuba Dive (No License Needed)', 'batangas', 'water', 'diving', 4500, 5200, '6 hours', 'Try scuba diving with a PADI instructor in Anilao, famous for colourful macro life. Pool briefing first.', ['No license needed', 'PADI instructor', 'Full gear rental'], ['diving', 'snorkel'], null],
    ['naia-transfer', 'NAIA Airport Transfer to Makati / BGC', 'manila', 'transport', 'airport', 950, null, '1 way', 'A driver waits at arrivals with your name. Fixed price, no surge, child seats on request.', ['Meet & greet at arrivals', 'Fixed price, no surge', 'Up to 3 bags per person'], ['airport'], null],
    ['ph-travel-sim', 'Philippines Travel SIM 20GB (Airport Pickup)', 'manila', 'connectivity', 'sim', 499, 650, '30 days', 'Pick up your SIM at NAIA arrivals and get online in minutes. Local number included for Grab and food delivery.', ['20GB data, 30 days', 'Local number included', 'Pickup at NAIA T1/T3'], ['sim', 'airport'], null],
    ['shibuya-harajuku-walk', 'Tokyo Shibuya & Harajuku Walking Tour', 'tokyo', 'tours', 'tokyo', 2600, null, '3 hours', 'Cross the famous scramble, explore Takeshita Street and the quiet Meiji Shrine forest with an English-speaking guide.', ['Shibuya Scramble Crossing', 'Meiji Shrine', 'Local street-food tips'], ['tokyo', 'kyoto'], null],
    ['fuji-kawaguchiko', 'Mt. Fuji & Lake Kawaguchiko Day Tour from Tokyo', 'tokyo', 'tours', 'fuji', 4900, 5600, '11 hours', 'A full day around Mt. Fuji: Lake Kawaguchiko, the Chureito Pagoda viewpoint and Oshino Hakkai village.', ['Round-trip coach from Shinjuku', 'Chureito Pagoda viewpoint', 'Free time at Lake Kawaguchiko'], ['fuji', 'tokyo'], 'Best seller'],
    ['kyoto-fushimi-morning', 'Kyoto Fushimi Inari Early Morning Hike', 'kyoto', 'tours', 'kyoto', 2900, null, '3 hours', 'Walk through thousands of torii gates before the tour buses arrive, with a guide who explains the shrine\'s story.', ['Start before the crowds', 'Hidden mountain trails', 'Matcha stop'], ['kyoto'], null],
    ['osaka-street-food', 'Osaka Dotonbori Street Food Night', 'osaka', 'food', 'osaka', 3200, 3500, '3 hours', 'Takoyaki, okonomiyaki, kushikatsu and more under the neon lights of Dotonbori. Six food stops included.', ['6 food stops', 'Neon Dotonbori at night', 'Vegetarian option'], ['osaka'], null],
    ['japan-esim', 'Japan eSIM Unlimited Data (15 days)', 'tokyo', 'connectivity', 'sim', 1150, 1400, '15 days', 'Scan a QR code before your flight and land connected. Works on most newer iPhone and Android phones.', ['Unlimited data', 'Instant QR delivery', 'Hotspot allowed'], ['sim'], 'Instant'],
    ['seoul-palace-hanbok', 'Seoul Gyeongbokgung Palace with Hanbok Rental', 'seoul', 'attractions', 'seoul', 1800, 2100, '4 hours', 'Rent a hanbok for free palace entry and photos at Gyeongbokgung, then walk to Bukchon Hanok Village.', ['Hanbok rental, 4 hours', 'Free palace entry in hanbok', 'Bukchon village walk'], ['seoul', 'namsan'], 'Best seller'],
    ['n-seoul-tower', 'N Seoul Tower Observatory Ticket', 'seoul', 'attractions', 'namsan', 1050, null, 'Open date', 'Skip the ticket line and enjoy the 360° view of Seoul from the observatory. Valid any day in the next 30 days.', ['Mobile ticket', 'Valid for 30 days', 'Best at sunset'], ['namsan', 'seoul'], null],
    ['singapore-marina-night', 'Singapore Gardens & Marina Bay Night Tour', 'singapore', 'tours', 'singapore', 2400, null, '4 hours', 'The light show at the Supertree Grove, a stroll across the Helix Bridge and supper at a hawker centre.', ['Garden light show', 'Helix Bridge walk', 'Hawker supper'], ['singapore'], null],
    ['bangkok-temples', 'Bangkok Temples Tour: Wat Arun, Wat Pho & Grand Palace', 'bangkok', 'tours', 'bangkok', 1900, 2300, '5 hours', 'See the reclining Buddha, cross the river by ferry to Wat Arun, and learn temple etiquette from a licensed guide.', ['Licensed guide', 'River ferry crossing', 'Entrance fees included'], ['bangkok', 'spa'], null],
    ['phiphi-speedboat', 'Phi Phi Islands Speedboat Day Trip from Phuket', 'phuket', 'water', 'phiphi', 3600, 4200, '9 hours', 'Speedboat to Maya Bay viewpoint, Pileh Lagoon and Bamboo Island with snorkelling and a Thai buffet lunch.', ['Maya Bay viewpoint', 'Snorkelling stops', 'Hotel pickup in Phuket'], ['phiphi', 'snorkel'], null],
    ['bangkok-thai-massage', 'Traditional Thai Massage (2 hours)', 'bangkok', 'wellness', 'spa', 1300, null, '2 hours', 'A full-body traditional Thai massage by certified therapists, with herbal tea after. Easy to book for the same day.', ['Certified therapists', 'Herbal tea after', 'Same-day booking'], ['spa'], null],
    ['hk-harbour-cruise', 'Hong Kong Victoria Harbour Night Cruise', 'hongkong', 'water', 'hongkong', 1500, null, '1 hour', 'Watch the skyline light up from the water on a relaxed harbour cruise with one free drink.', ['Skyline at night', 'One free drink', 'Tsim Sha Tsui pier'], ['hongkong'], null],
    ['taipei-101', 'Taipei 101 Observatory Ticket', 'taipei', 'attractions', 'taipei', 1350, 1500, 'Open date', 'Ride one of the world\'s fastest elevators to the 89th floor and see the city from above.', ['Mobile ticket', 'Fast elevator ride', 'Valid any day'], ['taipei'], null],
    ['bali-ubud-day', 'Bali Ubud Rice Terraces & Waterfall Tour', 'bali', 'tours', 'bali', 2700, 3100, '10 hours', 'Tegallalang rice terraces, a jungle waterfall, a coffee plantation and the Ubud art market with a private driver.', ['Private driver', 'Tegallalang rice terraces', 'Coffee tasting'], ['bali'], null]
  ];

  const ITINERARY = {
    tours: [['Pickup', 'Meet your guide at the hotel lobby or meeting point.'], ['First stop', 'Main sights with stories from your guide and time for photos.'], ['Lunch / break', 'A local meal or snack break (if included).'], ['Second stop', 'More sights at a relaxed pace.'], ['Drop-off', 'Back to your hotel or the meeting point.']],
    water: [['Check-in', 'Meet at the port or beach and get your gear.'], ['Briefing', 'Safety talk and quick snorkel tips.'], ['Island stops', 'Swim, snorkel and take photos at each stop.'], ['Lunch', 'Lunch on the boat or on the beach.'], ['Return', 'Back to the port.']],
    attractions: [['Arrive', 'Show your mobile voucher at the entrance.'], ['Explore', 'Enjoy the attraction at your own pace.']],
    food: [['Meet', 'Meet your food guide.'], ['Tastings', 'Walk between stops and try local favourites.'], ['Dessert', 'Finish with a sweet local treat.']],
    adventure: [['Meet & gear up', 'Get your safety gear and a briefing.'], ['Activity', 'The main adventure with certified guides.'], ['Rest', 'Snacks, photos and drop-off.']],
    wellness: [['Arrive', 'Check in and choose your pressure.'], ['Treatment', 'Your massage in a private room.'], ['Relax', 'Herbal tea before you go.']],
    transport: [['Arrival', 'Driver waits at arrivals with a name sign.'], ['Ride', 'Direct ride to your hotel.']],
    connectivity: [['Before you fly', 'Get your QR code or pickup voucher right after booking.'], ['Activate', 'Install or insert and you are online.']]
  };

  const REVIEW_LINES = {
    5: ['Super sulit! Our guide was so kind and the photos came out amazing.', 'Everything was on time and well organized. Will book again.', 'Best part of our trip. Highly recommended for families.', 'Smooth from booking to the actual day. The voucher worked right away.', 'Ang ganda! Clear instructions and very friendly staff.', 'Worth every peso. Small group so it never felt crowded.'],
    4: ['Great experience, just a bit of waiting at the start.', 'Very good overall. Lunch could be better but the views made up for it.', 'Guide was knowledgeable. Pickup was 15 minutes late.', 'Nice tour, a little rushed at the last stop.'],
    3: ['Okay lang. Crowded on a weekend, go on a weekday.', 'Decent but the meeting point was hard to find.'],
    2: ['The boat was late and nobody told us why. Refund for the delay took a while.']
  };

  const FIRST = ['Maria', 'Jose', 'Ana', 'Mark', 'Kristine', 'John', 'Camille', 'Paolo', 'Bea', 'Miguel', 'Andrea', 'Carlo', 'Nicole', 'Rafael', 'Patricia', 'Joshua', 'Angelica', 'Gabriel', 'Jasmine', 'Daniel', 'Clarisse', 'Enzo', 'Trisha', 'Kevin', 'Sofia', 'Luis', 'Bianca', 'Ramon', 'Lea', 'Vince', 'Hannah', 'Marco', 'Isabel', 'Adrian', 'Mika', 'Jerome', 'Faith', 'Nathan', 'Celine', 'Ivan'];
  const LAST = ['Santos', 'Reyes', 'Cruz', 'Bautista', 'Garcia', 'Mendoza', 'Torres', 'Flores', 'Villanueva', 'Ramos', 'Aquino', 'Castillo', 'Navarro', 'Domingo', 'Dela Cruz', 'Gonzales', 'Lim', 'Tan', 'Sy', 'Uy', 'Lopez', 'Rivera', 'Salazar', 'Pascual', 'Fernandez'];
  const COMPANIES = [
    ['Northpoint BPO Inc.', 'northpoint.example', 'BPO / outsourcing', 'Pasig', '500+'],
    ['Habi Design Studio', 'habidesign.example', 'Creative agency', 'Makati', '11–50'],
    ['Pinoy Pharma Corp.', 'pinoypharma.example', 'Healthcare', 'Taguig', '201–500'],
    ['Silangan Schools', 'silangan.example', 'Education', 'Quezon City', '51–200'],
    ['Kape Kultura Cafés', 'kapekultura.example', 'Food & beverage', 'Cebu City', '51–200'],
    ['Bayanihan Bank (Sample)', 'bayanihan.example', 'Banking', 'Makati', '500+'],
    ['Tala Tech Solutions', 'talatech.example', 'Software', 'BGC', '11–50'],
    ['Luzon Logistics', 'luzonlog.example', 'Logistics', 'Parañaque', '201–500']
  ];

  const STAFF = [
    { id: 'u1', name: 'Ralph (Owner)', short: 'Ralph', role: 'Owner', email: 'owner@demo.lakbay', password: 'Owner2026!' },
    { id: 'u2', name: 'Ella Ramos', short: 'Ella', role: 'Sales', email: 'sales@demo.lakbay', password: 'Sales2026!' },
    { id: 'u3', name: 'Jun Villareal', short: 'Jun', role: 'Support', email: 'support@demo.lakbay', password: 'Support2026!' },
    { id: 'u4', name: 'Kat Morales', short: 'Kat', role: 'Marketing', email: 'marketing@demo.lakbay', password: 'Market2026!' }
  ];

  const STAGES = [
    { key: 'new', name: 'New inquiry', prob: 10 },
    { key: 'quoted', name: 'Quote sent', prob: 40 },
    { key: 'nego', name: 'Negotiation', prob: 70 },
    { key: 'won', name: 'Booked (won)', prob: 100 },
    { key: 'lost', name: 'Lost', prob: 0 }
  ];

  const LIFECYCLE = [
    { key: 'subscriber', name: 'Subscriber' },
    { key: 'lead', name: 'Lead' },
    { key: 'mql', name: 'Interested lead' },
    { key: 'opportunity', name: 'In talks' },
    { key: 'customer', name: 'Customer' },
    { key: 'repeat', name: 'Repeat customer' }
  ];

  const TICKET_STATUS = ['New', 'Waiting on us', 'Waiting on customer', 'Closed'];

  const EMAIL_TEMPLATES = {
    booking_confirm: { name: 'Booking confirmation', subject: 'You\'re booked! Your Lakbay voucher {{ref}}', body: 'Hi {{first}},\n\nThank you for booking with Lakbay. Your voucher is ready in My Bookings. Show the QR code on the day of your activity.\n\nSee you soon!\nThe Lakbay team' },
    welcome: { name: 'Welcome email', subject: 'Welcome to Lakbay, {{first}} 🌴', body: 'Hi {{first}},\n\nThanks for joining Lakbay. Use code WELCOME10 for 10% off your first booking.\n\nHappy travels!' },
    trip_reminder: { name: 'Trip reminder', subject: 'Your trip is coming up, {{first}}', body: 'Hi {{first}},\n\nJust a reminder that your activity is coming up. Your voucher is in My Bookings.\n\nHave fun!' },
    review_request: { name: 'Review request', subject: 'How was your trip, {{first}}?', body: 'Hi {{first}},\n\nWe hope you had a great time. Leave a review in My Bookings and earn 50 Lakbay points.' },
    group_followup: { name: 'Group inquiry follow-up', subject: 'Your group trip request', body: 'Hi {{first}},\n\nThanks for your group trip request. One of our travel advisers will send you a quote within 24 hours.' },
    winback: { name: 'We miss you', subject: '{{first}}, your next trip is waiting', body: 'Hi {{first}},\n\nIt has been a while! Here is ₱300 off your next booking with code BALIK300.' },
    ticket_ack: { name: 'Support reply received', subject: 'We got your message [{{ref}}]', body: 'Hi {{first}},\n\nThanks for reaching out. Our support team will reply within 4 hours.' },
    refund_done: { name: 'Refund processed', subject: 'Your refund for {{ref}}', body: 'Hi {{first}},\n\nYour cancellation is confirmed and the refund is on its way (3–7 banking days).' }
  };

  window.LAKBAY_DATA = { DESTINATIONS, CATEGORIES, P, ITINERARY, REVIEW_LINES, FIRST, LAST, COMPANIES, STAFF, STAGES, LIFECYCLE, TICKET_STATUS, EMAIL_TEMPLATES };
})();
