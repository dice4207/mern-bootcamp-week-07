# TaskFlow Database · MongoDB Atlas
1. Create an Atlas cluster and a database user limited to your project database. Configure the network access list for your development and deployment environment. Copy the app connection URI with a database name.
2. Copy .env.example to .env locally. Set MONGO_URI there and keep it private. Run npm ci, then npm run dev. Node.js 24 LTS is used for the lab.
3. Compare Week 6's array with the Mongoose queries in src/controllers. Trace Task's title, status, dueDate and timestamps. Add a validated schema field and accept it in create and update. Reject invalid requests without changing existing data.
4. Run the full API test sequence. Create a task, restart the API, and show that the same ID still appears.
5. Deploy to Render using npm ci and npm start. Set MONGO_URI in Render's environment settings. Configure Atlas access for the service and verify CRUD after a restart. This lab uses a shared sample task list. Keep the deployment private or temporary until Week 8 adds accounts.

## Test the API
Use Thunder Client or Postman with http://localhost:5000/api/tasks.

| Action | Request | Expect |
| --- | --- | --- |
| List | GET /api/tasks | 200 and task array |
| Create | POST /api/tasks with {"title":"Try TaskFlow"} | 201 and an id |
| Complete | PATCH /api/tasks/:id with {"status":"done"} | 200 and completed task |
| Delete | DELETE /api/tasks/:id | 204 with no body |
| Create blank title | POST /api/tasks with {"title":" "} | 400 |
| Read a deleted record via PATCH | Repeat PATCH with a valid status | 404 |

Set Content-Type to application/json for requests with bodies. Replace :id with the created task ID.

## Automated grading

Start a local MongoDB instance and run `npm test`. Set `TEST_MONGO_URI` if it listens somewhere other than `127.0.0.1:27017`. The test uses and removes a randomly named test database. GitHub Actions supplies a local MongoDB service.

Open a pull request targeting `main` and complete the submission checklist. The Autograde Submission check runs when you open or update the pull request.
