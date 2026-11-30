const store = require( './store' );

const Vendor = store.entity( 'Vendor', (model) => {
    model.string( 'name' );
    model.label( 'name' );
} );

module.exports = Vendor;