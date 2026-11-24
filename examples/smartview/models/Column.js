/**File: models/Column.js
 * Model for a column of an Entity, including lookup target.
 */
import store from './store.js';
import Entity from './Entity.js';

const Column = store.entity('Column', model => {
  model.source('column_t');
  model.label('name');

  model.string('name');
  model.string('sourceColumn').source('source_column');
  model.string('dataType').source('data_type');
  model.boolean('nullable');
  model.string('defaultValue').source('default_value');
  model.integer('length');
  model.integer('precision');
  model.boolean('primaryKey').source('primary_key');
  model.string('displayName').source('display_name');
  model.boolean('hidden');
  model.string('lookupColumn').source('lookup_column');

  model.objectLink(Entity, 'entity').source('entity_id');
  model.objectLink(Entity, 'lookupEntity').source('lookup_entity_id');
});

export default Column;
