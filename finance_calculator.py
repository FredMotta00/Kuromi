from typing import List, Dict, Any

class FinanceCalculator:
    """
    Classe para gerenciar o controle financeiro pessoal.
    Ideal para ser integrada a uma API (ex: FastAPI ou Flask).
    """
    def __init__(self, income: float = 0.0):
        self.income = income
        self.fixed_expenses: List[Dict[str, Any]] = []
        self.variable_expenses: List[Dict[str, Any]] = []

    def set_income(self, amount: float) -> None:
        self.income = amount

    def add_fixed_expense(self, name: str, amount: float) -> None:
        self.fixed_expenses.append({"name": name, "amount": amount})

    def add_variable_expense(self, name: str, amount: float) -> None:
        self.variable_expenses.append({"name": name, "amount": amount})

    def get_total_fixed(self) -> float:
        return sum(item['amount'] for item in self.fixed_expenses)

    def get_total_variable(self) -> float:
        return sum(item['amount'] for item in self.variable_expenses)

    def get_total_expenses(self) -> float:
        return self.get_total_fixed() + self.get_total_variable()

    def get_balance(self) -> float:
        return self.income - self.get_total_expenses()

    def get_expense_percentage(self) -> float:
        if self.income == 0:
            return 0.0
        percentage = (self.get_total_expenses() / self.income) * 100
        return float(f"{percentage:.2f}")
