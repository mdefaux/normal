/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.createTable("device", function (table) {
        table.increments("id").primary();
        table.string("serial_number").notNullable();
        table.string("ip_address");
        table.string("hostname");
        table.integer("customer_id").unsigned().references("id").inTable("customer").onDelete("CASCADE");
        table.integer("site_id").unsigned().references("id").inTable("site").onDelete("CASCADE");
        table.integer("device_model_id").unsigned().references("id").inTable("device_model").onDelete("CASCADE");
        table.decimal("sell_price", 16, 2);
        table.decimal("buy_price", 16, 2);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.dropTable("device");
};
