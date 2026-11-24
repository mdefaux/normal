/**File: models/DataSource.js
 * Model for an external source controlled by the service: API, database or other.
 */
import store from './store.js';

const DataSource = store.entity('DataSource', model => {
  model.source('data_source_t');
  model.label('name');

  model.string('name');
  // postgres, mysql, api, file or other
  model.string('sourceType').source('source_type');
  // reference to a secret in the secret store, never the credentials themselves
  model.string('connectionRef').source('connection_ref');
  model.string('description');
  model.boolean('enabled');
});

export default DataSource;
