import assert from 'node:assert/strict';
import test from 'node:test';
import { packetJourney, journeyTime, hopTime, travelMs, dwellMs } from '../src/packet-journey.js';

test('packets travel and dwell at individual hops', () => {
  assert.ok(travelMs >= 2000 && dwellMs >= 1200);
  assert.equal(packetJourney(5, travelMs).hop, 1);
  assert.equal(packetJourney(5, travelMs + dwellMs / 2).stopped, true);
  assert.equal(packetJourney(5, travelMs + dwellMs + 10).leg, 1);
  assert.equal(packetJourney(5, hopTime(5)).arrived, true);
  assert.equal(journeyTime(5), 5 * travelMs + 4 * dwellMs + 1600);
});
