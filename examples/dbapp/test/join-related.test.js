const {Vendor,DeviceModel,Device} = require("./_common-schema.js");
const assert = require( "assert" );


describe( "Join related", function () {
    it( "query DeviceModel without related", async function () {
  /*       assert( DeviceModel.metaData.name === 'DeviceModel' );
        assert( DeviceModel.metaData.model.fields );
        let rs = await DeviceModel.select('*')
            .exec();
        assert( rs.length > 0 );
        assert( rs[0].Vendor.id === 1 );
        assert( !rs[0].Vendor.name ); */
        assert( Device.metaData.name === 'Device' );
        assert( Device.metaData.model.fields );
        let rs = await Device.select('*')
            .exec();
        assert( rs.length > 0 );
        assert( rs[0].DeviceModel.id === 3 );
        assert( !rs[0].DeviceModel.part_number );
    });
    it( "query all objectLookups (DeviceModel)", async function () {
        // prepares the query
        let query = Device.select( Device.DeviceModel );
        
        assert( query.relateds );
        assert( query.relateds.DeviceModel );
        assert( query.columns );
        assert( query.columns.length > 0 );
        assert( query.columns[0] );
        assert( query.columns[0].field.name === 'DeviceModel' );
        assert( query.columns[0].foreignTableAlias === '_jt_DEVICE_MODEL_DeviceModel' );
        assert( query.columns[0].idFieldKey === 'device_model_id' );
        assert( query.relateds.DeviceModel );
        // assert( rs.relateds.Vendor === rs.columns[1] );
        let rs = await query.exec();
        assert( rs.length > 0 );
        assert( rs[0].DeviceModel.part_number === 'DM3003' );
    });
    it( "query '*' and all objectLookup (DeviceModel)", async function () {
        // record set
        let query = Device.select('*')
            // .joinAllRelated();
            .selectAllRelated();
            // .where( Customer.name.equals( 'Yadel' ) )
        
        assert( query.relateds );
        assert( query.relateds.DeviceModel );
        assert( query.columns );
        assert( query.columns.length > 1 );
        assert( query.columns[1] );
        assert( query.columns[1].field.name === 'DeviceModel' );
        assert( query.columns[1].foreignTableAlias === '_jt_DEVICE_MODEL_DeviceModel' );
        assert( query.columns[1].idFieldKey === 'device_model_id' );
        assert( query.relateds.DeviceModel );
        // assert( rs.relateds.Vendor === rs.columns[1] );
        let rs = await query.exec();
        assert( rs.length > 0 );
        assert( rs[0].DeviceModel.part_number === 'DM3003' );
    });
    it( "query Device getting DeviceModel description", async function () {
        
        let rs = await Device.select('*')
            .select( 'DeviceModel' )
            // .debug()
            .exec();
        assert( rs.length > 0 );
        assert( rs[0].DeviceModel );
        assert( rs[0].DeviceModel.description );
        assert( rs[0].DeviceModel.description === 'Secure Firewall' );
    });

    // new seeding doesn't have objectLink on objectLink
    it( "query Device getting DeviceModel.Vendor as object", async function () {
        
        let query = Device //.select('*')
            .select( 'DeviceModel.vendor_foreign' )
            // .select( DeviceModel.Vendor )
            // .select( Device.DeviceModel.Vendor )
            // .joinAllRelated()
            // .debug()
            // .exec();


        // prepares the query
        // let query = DeviceModel.select( DeviceModel.Vendor );
        
        assert( query.relateds );
        assert( query.relateds.vendor_foreign );
        assert( query.relateds.DeviceModel );
        assert( query.columns );
        assert( query.columns.length > 0 );
        assert( query.columns[0] );
        assert( query.columns[0].field.name === 'DeviceModel' );
        assert( query.columns[0].foreignTableAlias === '_jt_DEVICE_MODEL_DeviceModel' );
        assert( query.columns[0].idFieldKey === 'device_model_id' );
        assert( query.columns[0].nested.field.name === 'vendor_foreign' );
        assert( query.columns[0].nested.foreignTableAlias === '_jt_VENDOR_vendor_foreign' );
        assert( query.columns[0].nested.idFieldKey === '_jt_DEVICE_MODEL_DeviceModel.vendor_id' );
        // assert( rs.relateds.Vendor === rs.columns[1] );
        let rs = await query.exec();
        assert( rs.length > 0 );
        assert( rs[0].vendor_foreign === undefined );

        assert( rs.length > 0 );
        assert( rs[0].DeviceModel );
        assert( rs[0].DeviceModel.vendor_foreign );
        assert( rs[0].DeviceModel.vendor_foreign.id === 1 );
        assert( rs[0].DeviceModel.vendor_foreign.name === 'VendorX' );
    });
    it( "query Device without related by Id", async function () {
        let rs = await Device.select('*')
            .selectAllRelated()
            .byId( 1 );
        assert( !Array.isArray( rs ) );
        assert( rs.DeviceModel.id === 3 );
        assert( rs.DeviceModel.part_number === 'DM3003' );
    });
    // it( "query DeviceModel without related filtering the id", async function () {
    //     let rs = await DeviceModel.select('Vendor')
    //         .where( DeviceModel.id.equals( 1 ) )
    //         .debug()
    //         .exec();
    //     assert( Array.isArray( rs ) );
    //     assert( rs.length > 0 );
    //     assert( rs[0].Vendor.id === 1 );
    //     assert( !rs[0].Vendor.name );
    // });
    // it( "query DeviceModel without related with a filter", async function () {
    //     let rs = await DeviceModel.select('Vendor')
    //         .where( DeviceModel.name.equals( 'PN001' ) )
    //         .exec();
    //     assert( Array.isArray( rs ) );
    //     assert( rs.length > 0 );
    //     assert( rs[0].Vendor.id === 1 );
    //     assert( !rs[0].Vendor.name );
    // });
    it( "query all objectLookups (Vendor)", async function () {
        // record set
        let query = DeviceModel.select( DeviceModel.vendor_foreign )
            .where( DeviceModel.part_number.equals( 'DM1001' ) )
            // .where( Customer.name.equals( 'Yadel' ) )
        
        assert( query.relateds );
        assert( query.relateds.vendor_foreign );
        assert( query.columns );
        assert( query.columns.length > 0 );
        assert( query.columns[0] );
        assert( query.columns[0].field.name === 'vendor_foreign' );
        assert( query.columns[0].foreignTableAlias === '_jt_VENDOR_vendor_foreign' );
        assert( query.columns[0].idFieldKey === 'vendor_id' );
        // assert( rs.relateds.Vendor === rs.columns[1] );
        let rs = await query.exec();
        assert( rs.length === 1 );
        assert( rs[0].vendor_foreign.name === 'VendorX' );
    });
    it( "query '*' and all objectLookup (Vendor)", async function () {
        // query
        let query = DeviceModel.select('*')
            .selectAllRelated()
            .where( DeviceModel.id.equals( 1 ) );
        
        assert( query.relateds );
        assert( query.relateds.vendor_foreign );
        assert( query.columns );
        assert( query.columns.length > 1 );
        assert( query.columns[1] );
        assert( query.columns[1].field.name === 'vendor_foreign' );
        assert( query.columns[1].foreignTableAlias === '_jt_VENDOR_vendor_foreign' );
        assert( query.columns[1].idFieldKey === 'vendor_id' );
        // assert( rs.relateds.Vendor === rs.columns[1] );
        let rs = await query.exec();
        assert( rs.length === 1 );
        assert( rs[0].vendor_foreign.name === 'VendorX' );
    });
    it( "query Device getting DeviceModel description", async function () {
        // query
        let query = Device.select('*')
            .select( 'DeviceModel' )
            .where( DeviceModel.id.equals( 1 ) )
            // .debug();
        
        assert( query.relateds );

        let rs = await query.exec();
        assert( rs.length === 6 );
        assert( rs[0].DeviceModel );
        assert( rs[0].DeviceModel.description );
        assert( rs[0].DeviceModel.description === 'High-speed Router' );
    });
    it( "query Device getting DeviceModel.Vendor as object", async function () {
        
        let rs = await Device.select('*')
            .select( 'DeviceModel.vendor_foreign' )
            .where( Device.id.equals( 1 ) )
            // .select( DeviceModel.Vendor )
            // .select( Device.DeviceModel.Vendor )
            // .joinAllRelated()
            // .debug()
            .exec();
        assert( rs.length === 1 );
        assert( rs[0].DeviceModel );
        assert( rs[0].DeviceModel.vendor_foreign );
        assert( rs[0].DeviceModel.vendor_foreign.id === 3 );
        assert( rs[0].DeviceModel.vendor_foreign.name === 'VendorZ' );
    });
});
