/**File: models/Application.js
 * Model for an application or API managed by the service.
 */
import store from './store.js';

const Application = store.entity('Application', model => {
  model.source('application_t');
  model.label('name');

  model.string('name');
  // app or api
  model.string('applicationType').source('application_type');
  // Entra ID application (client) id
  model.string('clientId').source('client_id');
  model.string('description');
  model.boolean('enabled');
});

export default Application;
