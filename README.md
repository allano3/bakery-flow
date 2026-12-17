# Bakery Flow

Open **index.html** directly in a WebGL 2 browser. Use **Load log** to replay a JSON file locally. Files stay in the browser. The direct-open version uses a generated copy of the two JSON files and requests Three.js from jsDelivr. A WebGL renderer draws the same geometry if the library is unavailable.

For local Three.js and live replacement of `sample.json`, run the following in the project directory with Node.js and Python 3 installed.

```sh
npm install
python3 -m http.server 8000 --bind 127.0.0.1
```

Visit [localhost:8000](http://localhost:8000). This only serves static files. Refresh after replacing the log. Run `node src/bundle.cjs` to refresh the direct-open copy after editing either JSON file. Run `npm test` with Node 20+ for replay and renderer checks using test doubles.

## Explore the floor

Follow sacks, dough, baked goods and cartons from left to right. Amber denotes loaves, teal rolls and violet pastries. Queue stacks are representative. Read the numeric counts for totals. Sales tickets show pickup deadlines and turn red when overdue. Scroll the tickets to see longer queues.

Select Baking and compare Siloed with Both neighbors. Global costs remain visible to researchers. Drag the floor to orbit, scroll to zoom and scrub to pause. At 1×, four operating minutes pass per second. The illustrative two-day sample lasts four minutes.

Each disruption adds a fixed sequence from `disruptions.json` and resumes at 1×. The sequence overlays the original events without recomputing production or costs. Try Full pipeline to see both affected stations. During the final 48 minutes the viewer seeks back to leave room. Restart replays added sequences. Reload the file to clear them.

## JSON contract

```json
{
  "days": 1,
  "illustrative": true,
  "events": [
    {"timestamp": 0, "type": "oven", "station": "Baking", "product": "rolls", "quantity": 2, "capacity": 4, "temperature": 185},
    {"timestamp": 5, "type": "order", "station": "Sales", "product": "rolls", "quantity": 6, "id": "A1", "deadline": 25}
  ]
}
```

Use 1–365 integer days. Set the optional boolean `illustrative` to true for examples. Times are elapsed operating minutes from Day 1 at 06:00, including fractions. Days run 06:00–14:00 with nights skipped. Timestamps and deadlines range from 0 to 480 × days. Ties follow array order.

Every event requires `timestamp`, `type`, `station` (Procurement, Mixing, Baking, Packing or Sales), `product` (loaves, rolls or pastries) and nonnegative integer `quantity`. Use finite nonnegative numbers and positive durations. Extra fields depend on type.

| Type | Meaning and additional fields |
| --- | --- |
| queue | Replace the waiting count for this station and product. Sales orders are counted separately. |
| stock | Replace Procurement stock for this product. |
| transfer | Move one representative shipment to the next station over `duration`. Origin cannot be Sales. |
| dough | Show waiting batches at Baking for `duration`. Set `life` ≥ duration. Dough turns orange then red near expiry. Equal values represent discard. |
| oven | Replace Baking occupancy. Supply `temperature` in °C and positive integer `capacity` ≥ quantity. For an idle changeover use zero quantity, `target` °C and `duration`. |
| order | Open or replace a Sales ticket with string `id` (1–12 characters) and absolute `deadline`. |
| pickup | Remove the Sales ticket matching `id`. |
| notice | Show `text` (1–40 characters) for `duration`. Quantity adds temporary waiting items. Optional `offline` boolean hides transfers involving this station and marks an affected oven idle. |
| waste, spoilage, changeover, late | Add explicit `cost` in USD to the corresponding global category. Use Sales and an order `id` for late fees. |

Snapshots persist until replaced. Counts start at zero. Transfers, deadlines and expiry do not generate additional events. Log each inventory change and cost explicitly.
