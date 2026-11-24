/**File: models/Relation.js
 * Model for a relation between two entities through columns.
 */
import store from './store.js';
import Entity from './Entity.js';
import Column from './Column.js';

const Relation = store.entity('Relation', model => {
  model.source('relation_t');
  model.label('name');

  model.string('name');
  // one-to-one, one-to-many or many-to-many
  model.string('relationType').source('relation_type');

  model.objectLink(Entity, 'fromEntity').source('from_entity_id');
  model.objectLink(Column, 'fromColumn').source('from_column_id');
  model.objectLink(Entity, 'toEntity').source('to_entity_id');
  model.objectLink(Column, 'toColumn').source('to_column_id');
});

export default Relation;
