/**File: models/ColumnView.js
 * Model for a column included in a View, with order and alias.
 */
import store from './store.js';
import View from './View.js';
import Column from './Column.js';

const ColumnView = store.entity('ColumnView', model => {
  model.source('column_view_t');

  model.integer('position');
  model.string('alias');
  model.string('sortDirection').source('sort_direction');

  model.objectLink(View, 'view').source('view_id');
  model.objectLink(Column, 'column').source('column_id');
});

export default ColumnView;
