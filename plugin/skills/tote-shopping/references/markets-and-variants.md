# Markets, currencies, and electronics variants

## Picking the right market

Follow this order:
1. What the shopper said in this chat ("ship to Mumbai", "in pounds", "for my brother in Toronto") or a pasted local URL (`amazon.in`, `amazon.co.uk`, `mediamarkt.de`).
2. Where the order actually ships (such as a gift going to another country).
3. Their saved country and postal code from `tote_context`.

Pass `market` (`US`, `IN`, `GB`, `DE`, `CA`, `AU`, etc.) on `tote_search`, `tote_check`, and `tote_buy_link` whenever shopping outside home. Never compare prices in two currencies as if they were equal.

## Regional notes

- **United States (`US`, `$`):** Prices exclude sales tax. Mention tax only when budgeting to the dollar. Deals, promo codes, and local weekly flyers (with ZIP code) are supported. Major stores: Amazon, Walmart, Target, Best Buy, Costco, Home Depot, REI, B&H, Newegg, Nordstrom, Wayfair, Woot, plus brand stores.
- **United Kingdom (`GB`, `£`):** Prices include VAT. Deals and promo codes are supported. Major stores: Amazon.co.uk, Argos, Currys, John Lewis, Very, AO, Boots, Selfridges, Marks & Spencer.
- **Germany (`DE`, `€`):** Prices include MwSt (VAT). Deals and promo codes are supported. Major stores: Amazon.de, MediaMarkt, Saturn, Otto, Zalando, Cyberport, Notebooksbilliger.
- **Canada (`CA`, `CA$`):** Prices exclude GST/HST/PST. Deals, promo codes, and local flyers (with postal code) are supported. Major stores: Amazon.ca, Best Buy Canada, Canadian Tire, Walmart.ca, Costco.ca, Sport Chek, MEC.
- **Australia (`AU`, `A$`):** Prices include GST. Deals and promo codes are supported. Major stores: Amazon.com.au, JB Hi-Fi, Harvey Norman, The Good Guys, Officeworks, Kmart, Big W, Myer, THE ICONIC.
- **India (`IN`, `₹`):** Use Indian digit grouping (`₹1,29,999`, not `₹129,999`). Selling prices include GST; discounts are shown off MRP. Pincode decides delivery and cash on delivery. Quote plain price before bank card, EMI, UPI cashback, or exchange offers. Prefer brand-authorized sellers for India warranty; many electronics are 7-day replacement only. Major stores: Amazon.in, Flipkart, Croma, Reliance Digital, Vijay Sales, Tata CLiQ, Myntra, Ajio, Nykaa, Decathlon.in.

## Cross-border shipping and duties

Never present a US store price (or any foreign store price) as a delivered total for an international shopper. State plainly that international shipping, import duties, and local taxes are not included, and flag plug, voltage, and warranty differences on electronics.

If Tote's catalog is thin in a country, search local retailers yourself and pass those pages into `tote_check` so fit and pricing still rank cleanly.

## Electronics variants to verify

- **Exact model number and generation:** Match model numbers, not marketing names. Retailers often use store-specific TV or appliance model numbers that differ by one letter. Never treat last year's model ("AirPods Pro 2" vs "Pro 3", "WH-1000XM5" vs "XM6", "DDJ-FLX2" vs "DDJ-FLX4") as a deal on the requested one.
- **Storage, RAM, and bundles:** Select storage and RAM on the page before reading price; the default is usually the cheapest tier. Compare single items to single items, not kits or bundles. If the shopper did not specify, pick the most sensible tier and state which one you used ("using the 256 GB model").
- **Phones (carrier, unlock, region):** Quote the unlocked price unless they asked for a carrier activation deal. Flag "International" or "Global" marketplace models for missing local warranty or carrier bands. Note eSIM vs physical SIM differences by country.
- **Condition and warranty:** Compare new with new. Open-box, refurbished, renewed, and used are separate tiers. Maker warranties usually apply only in the country of sale through authorized sellers.
