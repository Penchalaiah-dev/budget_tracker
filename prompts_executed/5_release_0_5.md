# Release 0.5
## Monthly Expenses
Implement following features to the Monthly Tracker page and api.
1. Combine three button in Monthly Tracker page into one with name `+ Add Transaction` with drop down options
  a. `Select Recurring` - On click should display `QuickAddRecurringTransaction` Modal pop up
  b. `Select Future Goal` - On click should display `QuickAddFutureExpense` Modal pop up
  c. `Add Transaction` - On Click should display `TransactionForm` Modal pop up
2. Move filter currently displayed next to transaction before `+ Add Transaction` drop down.
3. Remove Start_date and End Date date filters in the frontend and don't remove from backend.
4. Apply year, month, expense type and category filter to Added Recurring Transactions Pane when selected in the filters displayed next to `+ Add Transaction`
5. Apply year, month, expense type and category filter to Future Expenses Pane when selected in the filters displayed next to `+ Add Transaction`
6. Fix Added Recurring Transaction pane
    a. Currently it doesn't display any transactions for the selected filters
    b. It should display all the Recurring Transactions added for the selected month
7. Fix Future Expenses collapsable pane
    a. Currently it shows all the future expenses, it should show only added transactions for the on a selected month
    b. This pane should display only added future expenses into transactions for the selected month
8. Add ability to remove monthly contribution of Future Expenses from selected month, this action should reduce contributed_amount - amount mentioned in the transaction.
9. Add ability to update monthly contribution of Future Expense in the transaction, this should reflect in contributed_amount.
10. Add ability to remove recurring expense from the transactions table for the selected month
11. Add ability to update transaction amount for the recurring expense, this should reflect in transactions table.
    a. note this action should not update recurring_expense table.

#Update 2
1. Create new GET /api/recurring-transactions/getLinkedTransactions api, it should return recurring transaction with atleast one linked transaction for the selected month. It should apply all the filters available in Monthly tracker to the linked transactions
    a. Use this api for Monthly tracker in Recurring Transactions pane, do not use /api/recurring-transactions/ API.
    b. Note filters should not be applied to Recurring Transaction it should be applied only to linked transactions tables.

2. Create new GET /api/future-expenses/getLinkedTransactions api, it should return future expense with atleast one linked transaction for the selected month. It should apply all the filters available in Monthly tracker to the linked transactions
    a. Use this api for Monthly tracker in Future Expenses pane, do not use /api/future-expenses/ API.
    b. Note filters should not be applied to Future Expense it should be applied only to linked transactions tables.

# Update 3
Implement following feature in Monthly tracker
1. update Get /api/transactions/ api to return whose foreign keys - future_expense_id and recurring_expense_id are null
    
# Update 4
Implement following feature in Monthly tracker
1. Calculate summary metrics as specified below in front end
   a. Total Income = sum(selected month transactions amount) + sum(selected month recurring transactions amount) + sum(selected month future expenses) for Income category
   b. Total Expense = sum(selected month transactions amount) + sum(selected month recurring transactions amount) + sum(selected month future expenses) for Expense category
   c. Total Investments = sum(selected month transactions amount) + sum(selected month recurring transactions amount) + sum(selected month future expenses) for Investments category
   d. Net Income = Total Income - Total Expense - Total Investments
2. List Transactions display based on filters selected in the filters, currently it does not filter based on Year and Month, it applies only category and Type

# Update 5
1. Update /transactions api to accept Year and month and filter transactions response based on selected year and month

# Update 6
Perform following items in Monthly Tracker page
1. Review front-end and make components to utilize compact space
2. Remove `- Remove` button in Recurring Transaction collapsable pane
3. In Recurring Transactions collapsable pane, when edit is clicked use TransactionForm to edit the linked transaction. When update is clicked call transaction update api with all parameters of linked transaction. Ensure transaction api is able to accept all the parameters of linked transaction. Call /api/recurring-transactions/getLinkedTransactions to update the latest values in the screen.
4. Display Current month and year near Monthly Tracker Title.
5. In Recurring Transactions collapsable pane, when delete `-` button is clicked use delete transaction API to delete linked transaction. Call /api/recurring-transactions/getLinkedTransactions to update the screen.
6. In Future Expense collapsable pane, when edit is clicked use TransactionForm to edit the linked transaction. When update is clicked call transaction update api with all parameters of linked transaction. Ensure transaction api is able to accept all the parameters of linked transaction. Call /api/future-expenses/getLinkedTransactions to update the latest values in the screen.
7. In Future Expense collapsable pane, when delete `-` button is clicked use delete transaction API to delete linked transaction. Call /api/future-expenses/getLinkedTransactions to update the screen.
8. In QuickAddFutureExpense component should display expense which are not added to for the selected month. This filter can be done within the front-end, do not implement in back-end.
9. In QuickAddRecurringTransaction component should display transactions which are not added to for the selected month. This filter can be done within the front-end, do not implement in back-end.

# Update 7
1. In Monthly Tracker, RecurringTransactionsPane use GET 
  /api/recurring-transactions/getLinkedTransactions not GET 
  /api/recurring-transactions/ ensure all the query params passed from 
  selected filters

2. In Monthly Tracker, FutureExpensesPane use GET 
  /api/future-expenses/getLinkedTransactions not GET 
  /api/future-expenses/ ensure all the query params passed from 
  selected filters

# Update 8
1. In Monthly Tracker -> QuickAddRecurringTransaction component should display transactions which are not added to for the selected month. . This filter can be done within the front-end, do not implement in back-end. Don't change RecurringTransactionsPane Component.
2. In Monthly Tracker -> In QuickAddFutureExpense component should display expense which are not added to for the selected month. use api  /api/future-expenses/. This filter can be done within the front-end, do not implement in back-end. Don't change FutureExpensesPane component current implementation.
3. In Monthly Tracker -> In RecurringTransactionsPane and FutureExpensesPane, remove edit icon. 

# update 9
1. Remove the contributed amount column in the future_expenses table
2. Update /api/future-expenses/ api to calculate calculate  contributed_amount by left joining transactions table with future expenses and perform sum of transaction_amount with condition to filter transactions using start_date and end_date specified in future table.
3. Review all the sections for contributed_amount usage in the front-end and  contributed_amount metric is used and ensure it is reflected in it.
4. Review all the api call using future_expenses table, and calculate contributed_amount column based on above calculation