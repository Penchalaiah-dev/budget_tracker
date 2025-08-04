# Update1: 
 button         
  name `QuickAddSelection` and hide all filters and display filter icon at       
  right hand side of Transactions title, on click on the filter icon should      
  display filters.

# Update 2:
1. Rename `QuickAddSelection` button to `Select Expense` in monthly expense tracker
2. In the QuickAddSelection pop up update title to `Select Expense`
    a. Select Recurring Transaction should show existing Recurring Transactions from recurring_transactions table
    b. Select Future Expenses should show existing Future Expense 

# Update 3:
1. Update Existing Transaction table in database with new column called `future_expenses_id` and `recurring_expenses_id` as foreign keys
   a. `future_expenses_id` should store primary key of future_expenses
   b. `recurring_expenses_id` should store primary key of or recurring_transactions
2. In Monthly Expenses, Divide `Select Expense` button into two buttons `Select Future Goal` and `Select Recurring`.
   a. on-click of `Select Future Goal` it should display multi-select pop up window with ability to select Future Expenses and add to current transactions list with appropriate foreign key
        i. Once added update future_expenses table current month contribution to existing_contribution
        ii. Update monthly_contribution by recalculating target/months(end_date - start_date)
        iii. Date of transaction will be todays date
        iv. Transaction name is copied from future expense name
        v. Set category_name as `Future Goal`. Add this goal in categories table for Investment.
        vi. Transaction type as Investment
        vii. use monthly contribution as Transaction Amount.
   b. on-click of `Select Recurring Goal` it should display multi-select pop up window with ability to select Future Expenses and add to current transactions list with appropriate foreign key. Check below items for data copy from source table for selected Recurring transactions,
        i. date of transaction will be today date
        ii. Transaction name is the Recurring transaction name
        iii. Copy category and type to transaction
        iv. Copy Amount to transaction amount
3. Display all added transactions liked to future_expenses table inside Future Expense collapsable pane
4. Display all added transactions liked to recurring_transactions table inside Future Expense collapsable pane