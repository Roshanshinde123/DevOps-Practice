
public class CalculatorTest {

    public static void main(String[] args) {

        if (Calculator.add(20, 10) != 30)
            throw new AssertionError("Addition Failed");

        if (Calculator.subtract(20, 10) != 10)
            throw new AssertionError("Subtraction Failed");

        if (Calculator.multiply(20, 10) != 200)
            throw new AssertionError("Multiplication Failed");

        if (Calculator.divide(20, 10) != 2.0)
            throw new AssertionError("Division Failed");

        try {
            Calculator.divide(10, 0);
            throw new AssertionError("Division by zero test failed");
        } catch (ArithmeticException e) {
            System.out.println("Division by zero test passed");
        }

        System.out.println("All Calculator Tests Passed!");
    }
}
