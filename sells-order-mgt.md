## About the Project

Any one who want to handle his sell orders. The orders my received through Phone, instagram, whatsapp, telegram, or other way.

This dashboard simple and friendly use to manage order tracking from receiving order until deliver product to customer. Not include online delivery track for now.

## Role

act us senior full-stack engineer, UI/UX designer, and software architect.
Think carefully about requirement before implementing anything. follow professional full-stack engineer.

## tech stack

- Next.js
- typescript
- tailwindcss
- React icon use Lucide icon.
- pnpm
- authjs for authentication

##### PHASE 1 user interface

## context : what are we building?

Build modern, responsive sells orders dashboard for small business.
**The dashboard should include:**

Header should have:

- company name
- login name
- current date and time
- add order button

Table list of orders:

- Order ID.
- Order Date
- Customer name
- Customer email
- Customer phone number
- Quantity
- Unit Price
- Total Price
- Status: Pending is default, Preparing, Deliver. use color code for each of them
- Action button
  - View order
  - Edit order
  - Delete order
- The table hight fit to screen over flow use pagination.
- New order should be in top of list.

## UI/UX : how should it look and behave?

Clean and modern UI minimal interface

**LOGIN MODAL**
It is divided into two part:

- Login with email and password.
- Login with provider like google account and microsoft account and appel account
- Register for new user.
- forget password.

**ADD ORDER MODAL**

- Full name
- Email address
- country code for phone
- Phone number
- Product list example "flavour candle - $15"
- Quantity by default 1
- Price auto fill when selected product
- Total price
- Submit order button
- All fields are required

**VIEW ORDER MODAL**

- close button on top of modal
- ID number
- order date and time
- Full name
- Email address
- country code for phone
- Phone number
- Product list example "flavour candle - $15"
- Quantity by default 1
- Price auto fill when selected product
- Total price
- status

**EDIT ORDER MODAL**

- Full name
- Email address
- country code for phone
- Phone number
- Product list example "flavour candle - $15"
- Quantity by default 1
- Price can adjusted
- Total price
- Submit order button
- All fields are required

**DELETE ORDER MODAL**

This mode confirm to delete selected id. show details of that ID.

**plan mode: correction**
ok, Google/Microsoft/Apple link with official until connect with real link. Dashboard should have summary of total order number, Pending order number , Delivered order number show in card separately.

##### PHASE 2 Database #####

**First step**
First create Database

Ask your AI code agent use opencode artifact to create an interactive ER diagram.

**Second step**
replace all the mock data in this project with real postgreSQL database on Neon using Drizzle ORM based an ER diagram we just made.

