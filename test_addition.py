
from addition import add_three_numbers


def test_positive_numbers():
    assert add_three_numbers(10, 20, 30) == 60


def test_negative_numbers():
    assert add_three_numbers(-1, -2, -3) == -6


def test_zero():
    assert add_three_numbers(0, 0, 0) == 0


def test_mixed_numbers():
    assert add_three_numbers(10, -5, 5) == 10
