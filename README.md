# GridWatch-GH — Frontend

## Project Overview

GridWatch-GH is a community-based web application developed to help people in Ghana stay informed about power outages and electricity conditions in their communities.

Power interruptions can make it difficult for students, households and small businesses to plan their daily activities. People often have to rely on friends, neighbours or social media to find out whether electricity is available in a particular area.

The idea behind GridWatch-GH is to provide a central platform where people can report power outages, check electricity conditions in different areas and confirm reports shared by other users.

The application also provides safety and energy-saving tips to help users make better decisions about electricity usage and backup power. Administrators can manage reports, verify information, manage users and publish safety advisories.

## Project Information

- Institution: Academic City University
- Course: CS3139 — Web Technologies
- Academic Year: 2026/2027
- Semester: First Semester
- Selected Question: Question 1 — GridWatch GH
- Lecturer: Kimkpe Arnold Sylvian

## Deployment and Repository Links

| Resource | Link |

| Live Website | https://michael-decreator.github.io/gridwatch-frontend/ |
| Backend API | https://gridwatch-backend-kqgu.onrender.com/ |
| Frontend Repository | https://github.com/michael-decreator/gridwatch-frontend |
| Backend Repository | https://github.com/michael-decreator/gridwatch-backend |

The frontend is hosted on GitHub Pages, while the backend and PostgreSQL database are hosted on Render.

## Demonstration Login Details

Two demonstration accounts have been created to make it easier to test the application.

| Account Type | Email | Password |

| Standard User | demo@gridwatch.example | Provided privately with the submission on Kosi|
| Administrator | demo.admin@gridwatch.example | Provided privately with the submission on Kosi|

The standard user account can be used to submit reports, confirm community reports, manage personal information and access safety tips.

The administrator account provides access to report moderation, user management, safety advisories and platform statistics.

Passwords are shared privately through KOSI rather than published in the public repository for security reasons.

New users can also create their own accounts through the registration page.

## Feature Checklist

### 1. Accounts and Location Profiles

- [x] User registration and login
- [x] User logout
- [x] User authentication
- [x] City and neighbourhood information
- [x] Preferred backup power setup
- [x] Profile editing
- [x] Personal activity dashboard

### 2. Outage and Power Status Feed

- [x] Submit electricity status reports
- [x] Specify the affected area or neighbourhood
- [x] Report Power On, Outage or Low Voltage
- [x] Include estimated duration and additional notes
- [x] Automatically record report timestamps
- [x] Search reports by area
- [x] Filter reports by status and recency
- [x] View individual report details
- [x] Edit and remove personal reports
- [x] Report pagination and sorting

### 3. Community Advisories, Tips and Verification

- [x] Confirm reports submitted by other users
- [x] Prevent duplicate confirmations
- [x] Display community confirmation counts
- [x] Provide electricity safety and energy-saving tips
- [x] Filter safety tips by category
- [x] Bookmark helpful safety tips
- [x] View a summary of recent reports for a chosen area

### 4. Admin Moderation and Insights

- [x] Restrict administrator pages to authorised users
- [x] Verify community outage reports
- [x] Remove misleading or inappropriate reports
- [x] Restore removed reports
- [x] Publish official safety advisories
- [x] Edit existing safety advisories
- [x] Manage user accounts
- [x] Suspend and reactivate users
- [x] Display total reports
- [x] Display registered users
- [x] Display the number of active outage areas
- [x] Maintain moderation activity logs

## Additional Features

Apart from the main examination requirements, the application includes additional features that make it easier to use and manage.

These include a responsive interface, personal report management, report verification indicators, protected routes, automatic session handling and administrator activity logs.

GitHub Actions is also used to automatically build and deploy the frontend when changes are pushed to the main branch.

## Technologies Used

### Frontend

- HTML
- CSS
- JavaScript
- React
- Vite
- Tailwind CSS
- React Router
- Axios
- Lucide React
- Recharts

### Backend

- Node.js
- Express.js
- PostgreSQL
- JSON Web Tokens (JWT)
- bcrypt

### Development and Deployment Tools

- Visual Studio Code
- Git and GitHub
- GitHub Actions
- pgAdmin
- Render
- GitHub Pages

## System Architecture

GridWatch-GH uses a three-tier architecture.

The frontend handles the user interface and allows users to interact with the application. It communicates with the backend through REST API requests.

The backend handles authentication, report management, safety tips, administrator operations and database queries.

PostgreSQL stores user accounts, outage reports, community confirmations, bookmarks, safety tips and moderation records.


React Frontend (GitHub Pages)
              |
              | HTTPS / REST API
              |
Node.js and Express Backend (Render)
              |
              | Database Queries
              |
PostgreSQL Database (Render)


## Local Installation

### Prerequisites

Make sure the following are installed:

- Node.js 22.12 or later
- npm
- Git
- Visual Studio Code or another code editor

The backend must also be running if the frontend is being connected to a local database.

### Step 1: Clone the Repository

   bash
git clone https://github.com/michael-decreator/gridwatch-frontend.git


### Step 2: Open the Project Folder

   bash
cd gridwatch-frontend


### Step 3: Install Dependencies

   bash
npm ci


### Step 4: Configure the Environment

Create a `.env` file in the root of the frontend project.

For a locally running backend, add:

   env
VITE_API_URL=http://localhost:5000/api


To connect the local frontend to the deployed backend instead, use:

   env
VITE_API_URL=https://gridwatch-backend-kqgu.onrender.com/api

### Step 5: Start the Application

   bash
npm run dev


Open the local address displayed in the terminal.

### Step 6: Build for Production

   bash
npm run build


To preview the production build locally:

   bash
npm run preview


## How to Use the Application

### Creating an Account

Open the registration page and provide the required account and location information. After registering, sign in to access the user features.

### Reporting a Power Outage

Sign in and open the report submission page. Enter the affected area, select the current electricity status and provide any additional information before submitting the report.

### Viewing Community Reports

Open the outage reports page to browse reports submitted by other users. Search and filtering options are available to help find information about specific areas.

### Confirming a Report

Open an existing report and use the confirmation option if the information matches the electricity conditions in that area.

### Managing Personal Reports

The My Reports page allows users to view, edit and remove reports they have submitted.

### Accessing Safety Tips

The Safety Centre provides information about electricity safety, backup power and energy-saving practices. Users can browse categories and bookmark helpful tips.

### Administrator Access

Administrators have access to a separate dashboard where they can manage reports, users, safety advisories and platform statistics.

## Testing

The application was tested locally during development and again after deployment.

| Test | Result |

| Homepage and navigation | Passed |
| User registration and login | Passed |
| Outage report submission | Passed |
| Report editing and removal | Passed |
| Report searching and filtering | Passed |
| Area-based report summary | Passed |
| Profile management | Passed |
| Safety Centre | Passed |
| Administrator dashboard | Passed |
| Active outage area statistics | Passed |
| Frontend and backend communication | Passed |
| GitHub Pages navigation and refresh | Passed |

These results are based on manual testing carried out during the development and deployment process.

## Challenges Encountered

### Database Connection

During deployment, the backend initially failed to connect to the PostgreSQL database because of an SSL configuration issue. The database connection settings were reviewed and adjusted before testing the connection again.

### CORS Configuration

The deployed frontend could not initially retrieve information from the backend, even though the backend API was working.

This was resolved by configuring the backend to allow requests from the frontend's deployment address.

### React Routing

The frontend initially displayed a blank page because of a routing import issue. The imports were corrected, and the application was rebuilt and redeployed.

### GitHub Pages Deployment

Deploying the frontend on GitHub Pages required additional configuration for the Vite build and a GitHub Actions workflow. After completing the configuration, the application was successfully deployed and tested.

## AI Accountability and Attribution Log

AI was used as a development assistant throughout this project,
mainly for code guidance, troubleshooting, debugging and technical
explanations. I was responsible for implementing the application,
making design decisions, integrating its components, testing its
functionality and configuring its deployment.

| Area | AI Assistance | My Contribution |
|---|---|---|
| Page Development | Assisted with React code and component structure. | Implemented the Home, About, Login, Registration, Outages, Profile and Safety Centre pages, integrating the supplied code into the application. |
| User Interface | Provided suggestions and CSS guidance. | Selected and refined the page layouts, cards, navigation, typography and colour scheme. |
| Authentication | Assisted with authentication logic and protected routes. | Integrated the sign-in and registration pages and tested authentication using different accounts. |
| Backend Development | Assisted with Express routes and API logic. | Configured the backend, integrated the APIs and tested their functionality. |
| Database | Provided SQL guidance and helped debug queries. | Created and configured the PostgreSQL database, managed demonstration accounts and verified database records. |
| Testing and Debugging | Suggested solutions to errors encountered during development. | Identified issues through manual testing, applied corrections and verified the results. |
| Deployment | Provided deployment instructions and troubleshooting guidance. | Configured GitHub repositories, GitHub Pages, Render and the hosted PostgreSQL database. |
| Documentation | Assisted with organising and drafting documentation. | Reviewed the documentation to ensure it reflected the project and its implemented features. |

### Personal Reflection

One design decision I made was to change the original green colour
scheme to a blue-grey palette to give GridWatch-GH a more distinct
identity. I also encountered difficulties connecting the deployed
frontend to the backend, but through testing and troubleshooting,
I gained a better understanding of how the different parts of a
full-stack application communicate. This project helped me develop
practical experience in building, testing and deploying a complete
web application.

## Current Limitations

- The accuracy of community reports depends on the information submitted by users.
- The application does not receive electricity status information directly from electricity providers.
- The free Render backend may take some time to respond after a period of inactivity.
- Continued database availability depends on the hosting plan.
- Community reports should not be treated as official electricity provider announcements.

## Future Improvements

Possible improvements include:

- Electricity outage notifications.
- Map-based outage visualisation.
- Integration with official electricity provider information.
- Historical electricity availability trends.
- More detailed backup power planning tools.

## Conclusion

GridWatch-GH was developed to provide a practical way for communities to share information about electricity conditions.

The project combines frontend development, backend development, database management, authentication and cloud deployment into a single web application.

Although there is room for further improvement, the application provides a useful starting point for community-based power outage reporting and electricity awareness in Ghana.