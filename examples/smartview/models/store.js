/**File: models/store.js
 * Creates the normaly store, a collection of all models.
 * Uses the Knex connection defined in db/knex.js.
 */

import normaly from 'normaly';
import knex from '../db/knex.js';

// normaly is CommonJS: destructure from the default export
const { store, KdbStoreHost } = normaly;

store.setup(new KdbStoreHost(knex));

export default store;
