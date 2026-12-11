/**Tests the 'xsel' url parameter of the generic orm route,
 * selecting all fields plus nested related entities through a dotted path.
 * Task.project -> Project (task_t.id_project)
 * Project.owner -> User (project_t.id_user)
 * e.g. /orm/Task?xsel[]=*&xsel[]=project.owner
 */
describe('xsel: select nested related entities through url', function () {

    it('should return tasks with the name of the project owner', function (done) {
        chai.request(server)
            .get('/orm/Task?xsel[]=*&xsel[]=project.owner')
            .end(function (err, res) {
                should.not.exist(err);
                res.should.have.status(200);
                res.should.be.json;
                res.body.should.be.a('array');
                res.body.length.should.equal(4); // seeded task_t records

                let expected = {
                    1: { title: 'Peel the oranges', project: 'Arance Attese', owner: 'Aaron Arancioni' },
                    2: { title: 'Paint the bumpers', project: 'Bogus Bumpers', owner: 'Bill Bianchi' },
                    3: { title: 'Check core collisions', project: 'Collision Core', owner: 'Chen Ciani' },
                    4: { title: 'Squeeze the oranges', project: 'Arance Attese', owner: 'Aaron Arancioni' },
                };

                res.body.forEach((task) => {
                    let exp = expected[task.id];
                    should.exist(exp);
                    task.title.should.equal(exp.title);

                    task.should.have.property('project');
                    task.project.should.be.a('object');
                    task.project.name.should.equal(exp.project);

                    task.project.should.have.property('owner');
                    task.project.owner.should.be.a('object');
                    task.project.owner.name.should.equal(exp.owner);
                });
                done();
            });
    });

    // TODO: feature to be developed: group by and text filter on a nested joined table
    it('should group tasks by project owner filtering on the owner', function (done) {
        chai.request(server)
            .get('/orm/Task?xsel[]=*&xsel[]=project.owner&xgb[]=project.owner&cproject.owner[]=ci')
            .end(function (err, res) {
                should.not.exist(err);
                res.should.have.status(200);
                res.should.be.json;
                res.body.should.be.a('array');
                // 'ci' matches the label (domainName) of owners aarancioni and cciani
                // (tasks 1, 3, 4) -> one group for each owner
                res.body.length.should.equal(2);

                res.body.forEach((group) => {
                    group.should.have.property('project');
                    group.project.should.be.a('object');
                    group.project.should.have.property('owner');
                    group.project.owner.should.be.a('object');
                    group.project.owner.domainName.should.contain('ci');
                });

                let owners = res.body.map((group) => group.project.owner.domainName).sort();
                owners.should.deep.equal(['aarancioni', 'cciani']);
                done();
            });
    });
});
