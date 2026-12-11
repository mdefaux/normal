const store = require( './store' );

const Task = store.entity( 'Task', (model) => {
    model.source( 'task_t' );
    model.string( 'title' );
    model.label( 'title' );

    // object link to project
    model.objectLink( require( './Project' ) ).source( 'id_project' ).rename( 'project' );
} );

module.exports = Task;