
const { StoreHost } = require('../StoreHost');
const { KdbInsert } = require('./KdbInsert');
const { KdbQuery } = require('./KdbQuery');
const { KdbUpdate } = require('./KdbUpdate');
const { KdbDelete } = require('./KdbDelete');
const { KdbExpression } = require('./KdbExpression');

const JSON_DIALECTS = [ 'pg', 'postgres', 'postgresql', 'mysql', 'mysql2' ];

/**Throws if the entity has json fields and the knex client cannot store them natively.
 * Only string client names are checked; a custom client class is trusted.
 */
function assertJsonSupported( entity, knex ) {
    const hasJson = Object.values( entity.metaData.model.fields )
        .some( f => f.type === 'json' );
    if ( !hasJson ) {
        return;
    }
    const client = knex?.client?.config?.client;
    if ( typeof client === 'string' && !JSON_DIALECTS.includes( client ) ) {
        throw new Error( `NORMALY-0009 entity '${entity.metaData.name}' has json fields, `
            + `not supported by knex client '${client}'. Supported clients: ${JSON_DIALECTS.join( ', ' )}.` );
    }
}

class KdbStoreHost extends StoreHost 
{
    constructor( knex )
    {
        super();
        this.knex = knex;
    }

    createQuery( entity ) {
        // const query = super.createQuery( entity );

        // composeWhere( query, entity );

        // composeKdbQuery( query, entity );
        assertJsonSupported( entity, this.knex );
        return new KdbQuery( entity, this.knex );
    }

    createInsert( entity ) {
        assertJsonSupported( entity, this.knex );
        return new KdbInsert( entity, this.knex );
    }

    createUpdate( entity ) {
        // composeWhere( query, entity );
        assertJsonSupported( entity, this.knex );
        return new KdbUpdate( entity, this.knex );
    }

    createDelete( entity ) {
        // composeWhere( query, entity );
        return new KdbDelete( entity, this.knex );
    }

    /**Composes an aggregation expression
     * 
     * @param {fieldAggregation} the aggreagtion on column to compose 
     * @returns FieldAggregation
     */
     composeAggregation( fieldAggregation ) {
        return KdbExpression.composeAggregation( fieldAggregation );
    }

    async transaction( callback ) {
        return await this.knex.transaction( callback );
    }
}

exports.KdbStoreHost = KdbStoreHost;
