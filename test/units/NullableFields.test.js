const assert = require('assert');
const knexFactory = require('knex');
const store = require('../../src/ForteORM');
const { KdbInsert } = require('../../src/orm/kdbhost/KdbInsert');
const { KdbUpdate } = require('../../src/orm/kdbhost/KdbUpdate');
const { KdbQuery } = require('../../src/orm/kdbhost/KdbQuery');
const { KdbStoreHost } = require('../../src/orm/kdbhost/KdbHost');

const knexPg = knexFactory({ client: 'pg' });
const knexMy = knexFactory({ client: 'mysql2' });
const knexSqlite = knexFactory({ client: 'sqlite3', useNullAsDefault: true });

const target = store.entity('NullableTarget', (model) => {
    model.source('nullable_target');
    model.number('id');
    model.label('id');
    model.string('name');
});

// a separate target per link: links to the same entity share the foreign key column
const otherTarget = store.entity('NullableOtherTarget', (model) => {
    model.source('nullable_other_target');
    model.number('id');
    model.label('id');
});

const item = store.entity('NullableItem', (model) => {
    model.source('nullable_item');
    model.number('id');
    model.label('id');
    model.string('title').nullable();
    model.number('amount');
    model.objectLink(target, 'optionalLink').nullable();
    model.objectLink(otherTarget, 'requiredLink').required();
});

const doc = store.entity('NullableJsonDoc', (model) => {
    model.source('nullable_json_doc');
    model.number('id');
    model.label('id');
    model.json('payload').nullable();
});

// returns the SQL and bindings produced by an insert for the given record
function insertSql(entity, record, knex = knexPg) {
    const statement = new KdbInsert(entity, knex);
    statement.value(record);
    return knex(entity.model.dbTableName).insert(statement.processedRecord).toSQL().toNative();
}

function updateSql(entity, record, knex = knexPg) {
    const statement = new KdbUpdate(entity, knex);
    statement.value(1, record);
    return knex(entity.model.dbTableName).update(statement.processedRecord).toSQL().toNative();
}

describe('nullable and required fields', () => {

    describe('definition', () => {
        it('fields are nullable by default and serialize as nullable', () => {
            assert.strictEqual(item.model.fields.amount.required, undefined);
            assert.strictEqual(item.model.fields.amount.serialize().nullable, true);
        });

        it('nullable() on a scalar keeps the field nullable', () => {
            assert.strictEqual(item.model.fields.title.serialize().nullable, true);
        });

        it('required() makes scalar and link fields non-nullable', () => {
            assert.strictEqual(item.model.fields.requiredLink.serialize().nullable, false);
            assert.strictEqual(item.model.fields.optionalLink.serialize().nullable, true);
        });
    });

    describe('insert', () => {
        it('writes SQL NULL for an explicit null scalar', () => {
            const { sql, bindings } = insertSql(item, { title: null, amount: 3, requiredLink: { id: 1 } });
            assert.match(sql, /"title"/);
            assert.ok(bindings.includes(null));
        });

        it('omits an undefined property from the statement instead of writing null', () => {
            const statement = new KdbInsert(item, knexPg);
            statement.value({ amount: 3, requiredLink: { id: 1 } });
            assert.strictEqual('title' in statement.processedRecord, false);
            assert.strictEqual('optionalLink' in statement.processedRecord, false);
        });

        it('writes SQL NULL for a null nullable link', () => {
            const statement = new KdbInsert(item, knexPg);
            statement.value({ optionalLink: null, requiredLink: { id: 1 } });
            const values = Object.values(statement.processedRecord);
            assert.ok(values.includes(null), 'null link should be written as SQL NULL');
            assert.ok(!values.some(v => v && typeof v === 'object'), 'null link must not become { id: null }');
        });

        it('rejects an explicit null on a required scalar', () => {
            const required = store.entity('NullableRequiredScalar', (model) => {
                model.source('nullable_required_scalar');
                model.number('id');
                model.label('id');
                model.string('code').required();
            });
            assert.throws(() => insertSql(required, { code: null }), /NORMALY-0005.*'code'/);
        });

        it('rejects an explicit null on a required link', () => {
            assert.throws(
                () => insertSql(item, { amount: 1, requiredLink: null }),
                /NORMALY-0005.*'requiredLink'/
            );
        });

        it('does not check omitted required fields', () => {
            assert.doesNotThrow(() => insertSql(item, { amount: 1 }));
        });
    });

    describe('read', () => {
        it('reads a null foreign key back as null, not as { id: null }', () => {
            const query = new KdbQuery(item, knexPg);
            const link = item.model.fields.optionalLink;
            const record = { [link.sqlSource]: null };
            assert.strictEqual(query.readRelated(record, link, {}), null);
        });

        it('keeps an object when the foreign key is not selected', () => {
            const query = new KdbQuery(item, knexPg);
            const link = item.model.fields.optionalLink;
            const related = query.readRelated({}, link, {});
            assert.notStrictEqual(related, null);
        });
    });

    describe('update', () => {
        it('writes SQL NULL for an explicit null on a nullable scalar', () => {
            const { sql, bindings } = updateSql(item, { title: null });
            assert.match(sql, /"title" = \$1/);
            assert.ok(bindings.includes(null));
        });

        it('leaves omitted properties out of the update statement', () => {
            const statement = new KdbUpdate(item, knexPg);
            statement.value(1, { amount: 7 });
            assert.strictEqual('title' in statement.processedRecord, false);
        });

        it('rejects an explicit null on a required link', () => {
            assert.throws(
                () => updateSql(item, { requiredLink: null }),
                /NORMALY-0005/
            );
        });
    });

    describe('json field', () => {
        it('stores native values as JSON text on pg', () => {
            const { bindings } = insertSql(doc, { payload: { a: 1, tags: ['x'] } }, knexPg);
            assert.ok(bindings.includes('{"a":1,"tags":["x"]}'));
        });

        it('stores native values as JSON text on mysql2', () => {
            const { bindings } = insertSql(doc, { payload: [1, 'two', true] }, knexMy);
            assert.ok(bindings.includes('[1,"two",true]'));
        });

        it('writes SQL NULL for a null json value', () => {
            const { bindings } = insertSql(doc, { payload: null }, knexMy);
            assert.ok(bindings.includes(null));
        });

        it('keeps a string value as a JSON string, not as raw text', () => {
            const { bindings } = insertSql(doc, { payload: 'plain' }, knexPg);
            assert.ok(bindings.includes('"plain"'));
        });

        it('rejects comparison operators on json fields', () => {
            assert.throws(() => doc.model.fields.payload.equals(), /NORMALY-0007/);
        });

        it('rejects json entities on a client without native json support', () => {
            const host = new KdbStoreHost(knexSqlite);
            assert.throws(() => host.createInsert(doc), /NORMALY-0009.*sqlite3/);
            assert.throws(() => host.createUpdate(doc), /NORMALY-0009/);
            assert.throws(() => host.createQuery(doc), /NORMALY-0009/);
        });

        it('accepts json entities on pg and mysql2 clients', () => {
            assert.ok(new KdbStoreHost(knexPg).createInsert(doc));
            assert.ok(new KdbStoreHost(knexMy).createQuery(doc));
        });

        it('rejects a json field as the id of an entity', () => {
            assert.throws(() => store.entity('NullableJsonId', (model) => {
                model.source('nullable_json_id');
                model.json('key');
                model.id('key');
            }), /NORMALY-0008/);
        });
    });
});

describe('model field named like a query property', () => {
    const selfNamed = store.entity('NullableSelfNamed', (model) => {
        model.source('nullable_self_named');
        model.number('id');
        model.label('id');
        model.objectLink(target, 'entity').nullable();
    });

    it('does not shadow the query entity and builds a where on the field', () => {
        const query = new KdbQuery(selfNamed, knexPg).select('*').where(selfNamed.entity.equals(1));
        assert.strictEqual(query.entity, selfNamed);
        assert.doesNotThrow(() => query.build());
        assert.match(query.qb.toSQL().sql, /where/i);
    });

    it('keeps query-level accessors for ordinary field names', () => {
        const query = new KdbQuery(item, knexPg);
        assert.strictEqual(query.title.sourceAlias, 'nullable_item');
    });
});

after(async () => {
    await Promise.all([knexPg.destroy(), knexMy.destroy(), knexSqlite.destroy()]);
});
