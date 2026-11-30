const Customer = require( './Customer' );
const User = require( './User' );
const Project = require( './Project' );
const DevicePrice = require('./DevicePrice');
const Site = require( './Site' );

module.exports = {
    Customer: Customer,
    User: User,
    Project: Project,
    DevicePrice: DevicePrice,
    Site: Site,
    ProjectUser: require( './ProjectUser' ),
    Task: require( './Task' ),
}
