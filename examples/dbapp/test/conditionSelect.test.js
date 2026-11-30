const {DeviceModel,Device} = require("./_common-schema.js");
const assert = require( "assert" );

describe('All tests on SELECT conditions, with various parameters', function() {


    // get data with api endpoint
    it('should get first page of data', function(done) {
        chai.request(server)
            .get('/orm/Customer/all')
            .end(function(err, res) {
                res.should.have.status(200);
                res.should.be.json; // should be json
                res.body.should.be.a('array');
                res.body.length.should.equal(50); // number of entity
                res.body[0].should.have.property('id');
                res.body[0].id.should.equals(1);
                res.body[0].should.have.property('name');
                res.body[0].name.should.equals('Wordpedia');
                res.body[0].should.have.property('address');
                res.body[0].should.have.property('telephone');
                done();
            });
    });


    // get data querying the model
    it( "query DeviceModel byId", async function () {
        let rs = await DeviceModel.select('*')
            .byId( 1 );
        assert( !Array.isArray( rs ) );
        assert( rs.vendor_foreign.id === 1 );
        assert( !rs.vendor_foreign.name ); // not getting label of objectLinks; object with id only {id: 1}
    });

    it( "query all objectLookups (Vendor)", async function () {
        // record set
        let query = DeviceModel.select( DeviceModel.vendor_foreign );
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
        assert( rs.length === 5 );
        assert( rs[0].vendor_foreign.name === 'VendorX' );
    });


        // tests on join/selectAllRelated
        it( "query DeviceModel without related", async function () {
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