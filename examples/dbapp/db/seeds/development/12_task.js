/** Adds seeding data for task_t table
 *  @param { import("knex").Knex } knex
 *  @returns { Promise<void> }
 */
exports.seed = async function(knex) {
  // Deletes ALL existing entries
  await knex('task_t').del();
  await knex('task_t').insert([
    {id: 1, title: 'Peel the oranges', id_project: 1},       // owner: aarancioni
    {id: 2, title: 'Paint the bumpers', id_project: 2},      // owner: bbianchi
    {id: 3, title: 'Check core collisions', id_project: 3},  // owner: cciani
    {id: 4, title: 'Squeeze the oranges', id_project: 1},    // owner: aarancioni
  ]);
};
