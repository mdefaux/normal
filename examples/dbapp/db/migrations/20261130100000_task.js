/**Adds the task_t table: each task belongs to a project (id_project)
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {

    return knex.schema.createTable( 'task_t', (table) => {
        table.increments( 'id' );
        table.string( 'title' );
        table.integer( 'id_project' ).unsigned()
            .references( 'id' ).inTable( 'project_t' )
            .onDelete( 'CASCADE' ).onUpdate( 'CASCADE' );
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {

    return knex.schema.dropTable( 'task_t' );
};
