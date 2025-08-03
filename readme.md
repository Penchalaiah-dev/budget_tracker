# YPD Budget Tracker

## Introduction
This web application used for tracking budget for each indian financial year - April to March. All amount specified is denoted in rupee.

## Technology Stack
1. Front-end: React
    a. use tailwind css
    b. Redux to maintain user state.
2. Back-end: Node js
    a. Use express framework for routing request
    b. Use passport for authentication.
3. Database: Postgres

## General Instructions
1. Authentication: Basic username and password
2. Login page should have ability to login, register and reset password
3. After login page should be divided into header, body and footer
    a. Header: Should display name and on click it will ability to log out.
    b. Body: should be divided into section - Nav Bar (100 px of screen) and should show content
    c. footer: Contribution by Penchalaiah

## Database setup
1. Date dimension
    a. Should have all standard date dimensional fields with primary key - date with yyyymmdd format
    b. Generate a node js program to fill this dimension
2. Categories dimension
    a. Generate possible expense/income/investment category
    b. columns - Category, Type (Expense, Income or investment)
2. Generate remaining tables as required by below features.

## Feature 1: Dashboard
1. Should be listed as card each displaying different insights.
2. Card 1: Burn down chart of Monthly income should have Year and Month filter (retrieved from Date dimension.)
3. Card 2: Month on Month income and expenses chart.

## Feature 2: Monthly Budget Tracker
1. On click of Monthly Budget - Retrieve list of income and expenses for the current month.
   a. List should be ordered by Date
   b. should contain additional column with rolling total.
   c. In the top left it should have Year and Month selected with current month and year
        i. data for these drop-down should be filled from Date dimension.
2. Allocate 200 px of the content screen for adding Income or expense.
   a. if screen size is less than 800px then hide this screen and show a add button on the top and display this section in a modal pop up.
   b. Following are fields for new Income/Expense/ Investment
        i. Datetime input
        ii. Type Options Dropdown = Income or Expense or Investment - Default Expense
        iii. Category = Generate possible categories - Default food
        iv. Name
        iv. Amount in rupees.
3. ability to edit existing expense or investment.


## Feature 3: Yearly Future Expense tracker
1. List all the yearly future expense
2. Calculate monthly contribution needed to achieve the expense
4. Add new Yearly future expense with fields - Start date, total amount, Payment date
    a. Monthly contribution = total amount / month(end date - start date)


## Feature 4: Recurring Investment / Expenses
1. List all the recurring investment or expenses
    a. Delete button.
2. Add new recurring Investment or expense.
    a. fields => Day of month for deduction, Desc

## On Node JS server start:
1. Check current month is added with Recurring investment and expense using deduction_id
    a. If not added, add the recurring investment or expense to current month with date of month end.
2. Check current month is added with Future expense for the month
    a. If not added, add the future expense monthly contribution.

