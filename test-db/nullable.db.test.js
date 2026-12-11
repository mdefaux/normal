/**Live round-trip tests for nullable fields, optional links and json fields.
 *
 * These tests need a real database and are kept out of the unit suite.
 * Each dialect runs only when its connection url is set, otherwise it is skipped:
 *   TEST_PG_URL=postgres://test-user:test@localhost:5433/test-db   (examples/dbapp container)
 *   TEST_MYSQL_URL=mysql://user:pass@localhost:3306/normaly_test
 *
 * Run with: npm run test:db
 */
const assert = require('assert');
const knexFactory = require('knex');
const store = require('../src/ForteORM');
const { KdbStoreHost } = require('../src/orm/kdbhost/KdbHost');

const dialects = [
    { client: 'pg', env: 'TEST_PG_URL', suffix: 'Pg' },
    { client: 'mysql2', env: 'TEST_MYSQL_URL', suffix: 'My' },
];

for (const { client, env, suffix } of dialects) {
    const url = process.env[env];

    describe(`nullable fields and json on ${client}`, function () {

        if (!url) {
            it.skip(`round-trip (set ${env} to run)`, () => { });
            return;
        }

        this.timeout(10000);

        const tables = {
            target: `nl_target_${suffix.toLowerCase()}`,
            other: `nl_other_${suffix.toLowerCase()}`,
            item: `nl_item_${suffix.toLowerCase()}`,
        };
        let knex;
        let targetE, otherE, itemE;

        before(async () => {
            knex = knexFactory({ client, connection: url });
            store.setup(new KdbStoreHost(knex));

            await knex.schema.dropTableIfExists(tables.item);
            await knex.schema.dropTableIfExists(tables.target);
            await knex.schema.dropTableIfExists(tables.other);
            await knex.schema.createTable(tables.target, (t) => {
                t.increments('id');
                t.string('name').nullable();
            });
            await knex.schema.createTable(tables.other, (t) => {
                t.increments('id');
                t.string('name').nullable();
            });
            await knex.schema.createTable(tables.item, (t) => {
                t.increments('id');
                t.string('title').nullable();
                t.integer('amount').nullable();
                t.json('payload').nullable();
                t.integer('link_id').nullable();
                t.integer('required_link_id').notNullable();
            });

            targetE = store.entity(`NlTarget${suffix}`, (model) => {
                model.source(tables.target);
                model.number('id');
                model.id('id');
                model.label('name');
                model.string('name');
            });
            otherE = store.entity(`NlOther${suffix}`, (model) => {
                model.source(tables.other);
                model.number('id');
                model.id('id');
                model.label('name');
                model.string('name');
            });
            itemE = store.entity(`NlItem${suffix}`, (model) => {
                model.source(tables.item);
                model.number('id');
                model.id('id');
                model.label('id');
                model.string('title').nullable();
                model.number('amount').nullable();
                model.json('payload').nullable();
                model.objectLink(targetE, 'link').source('link_id').nullable();
                model.objectLink(otherE, 'requiredLink').source('required_link_id').required();
            });
        });

        after(async () => {
            if (!knex) return;
            await knex.schema.dropTableIfExists(tables.item);
            await knex.schema.dropTableIfExists(tables.target);
            await knex.schema.dropTableIfExists(tables.other);
            await knex.destroy();
        });

        it('round-trips a null optional link and null scalars as SQL NULL', async () => {
            const req = await otherE.insert({ name: 'required' });
            const rec = await itemE.insert({ title: null, amount: null, requiredLink: { id: req.id }, link: null });

            assert.strictEqual(rec.title, null);
            assert.strictEqual(rec.amount, null);
            assert.strictEqual(rec.link, null);
            assert.strictEqual((await itemE.getRecord(rec.id)).link, null);
        });

        it('sets and clears an optional link through update', async () => {
            const req = await otherE.insert({ name: 'required' });
            const target = await targetE.insert({ name: 'target' });
            const rec = await itemE.insert({ requiredLink: { id: req.id }, link: null });

            await itemE.update(rec.id, { link: { id: target.id } });
            assert.strictEqual((await itemE.getRecord(rec.id)).link.id, target.id);

            await itemE.update(rec.id, { link: null });
            assert.strictEqual((await itemE.getRecord(rec.id)).link, null);
        });

        it('keeps omitted properties and writes explicit nulls on update', async () => {
            const req = await otherE.insert({ name: 'required' });
            const rec = await itemE.insert({ title: 'kept', amount: 1, requiredLink: { id: req.id } });

            await itemE.update(rec.id, { amount: 9 });
            let read = await itemE.getRecord(rec.id);
            assert.strictEqual(read.title, 'kept');
            assert.strictEqual(read.amount, 9);

            await itemE.update(rec.id, { title: null });
            read = await itemE.getRecord(rec.id);
            assert.strictEqual(read.title, null);
        });

        it('rejects an explicit null on a required link before writing', async () => {
            await assert.rejects(
                itemE.insert({ amount: 1, requiredLink: null }),
                /NORMALY-0005.*'requiredLink'/
            );
        });

        it('round-trips json values as native JavaScript values', async () => {
            const req = await otherE.insert({ name: 'required' });
            const payload = { a: 1, list: [1, 'x', true], nested: { ok: null } };
            const rec = await itemE.insert({ requiredLink: { id: req.id }, payload });
            assert.deepStrictEqual((await itemE.getRecord(rec.id)).payload, payload);

            await itemE.update(rec.id, { payload: [1, 2] });
            assert.deepStrictEqual((await itemE.getRecord(rec.id)).payload, [1, 2]);

            await itemE.update(rec.id, { payload: 'text' });
            assert.strictEqual((await itemE.getRecord(rec.id)).payload, 'text');

            await itemE.update(rec.id, { payload: null });
            assert.strictEqual((await itemE.getRecord(rec.id)).payload, null);
        });
    });
}
