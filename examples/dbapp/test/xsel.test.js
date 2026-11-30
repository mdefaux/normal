/**Tests the 'xsel' url parameter of the generic orm route,
 * selecting all fields plus a nested related entity (Project.User)
 * e.g. /orm/ProjectUser?xsel[]=*&xsel[]=Project.User
 */
describe('xsel: select related entities through url', function () {

    it('should select all fields and the nested User.email', function (done) {
        chai.request(server)
            .get('/orm/Project?xsel[]=*&xsel[]=User.email')
            .end(function (err, res) {
                should.not.exist(err);
                res.should.have.status(200);
                res.should.be.json;
                res.body.should.be.a('array');
                res.body.length.should.equal(4); // seeded project_user records

                let first = res.body.find((r) => r.id === 1);
                first.should.have.property('Project');
                first.Project.should.be.a('object');
                first.Project.id.should.equal(1);
                first.Project.name.should.equal('Arance Attese');

                first.Project.should.have.property('User');
                first.Project.User.should.be.a('object');
                first.Project.User.id.should.equal(1);
                first.Project.User.domainName.should.equal('aarancioni');
                first.Project.User.name.should.equal('Aaron Arancioni');
                first.Project.User.should.not.have.property('projects'); // 'many' relation is not a column

                let fourth = res.body.find((r) => r.id === 4);
                fourth.Project.name.should.equal('Collision Core');
                fourth.Project.User.domainName.should.equal('cciani');
                done();
            });
    });
});
