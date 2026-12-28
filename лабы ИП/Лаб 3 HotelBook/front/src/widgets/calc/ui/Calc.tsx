import { Button, Form } from "react-bootstrap";
import { useForm, useWatch } from "react-hook-form";

const initState = {
    a: 2,
    b: 2,
    c: 0,
    operator: "3" as "1" | "2" | "3" | "4",
};

type CalcValues = typeof initState;

const opSymbols: Record<string, string> = { "1": "+", "2": "-", "3": "*", "4": "/" };

const getResult = (operator: string, a: number, b: number): number => {
    switch (operator) {
        case "1": {
            return a + b;
        }
        case "2": {
            return a - b;
        }
        case "3": {
            return a * b;
        }
        case "4": {
            return b === 0 ? 0 : a / b;
        }
        default: {
            return 0;
        }
    }
};

export const Calc = () => {
    const {
        register,
        handleSubmit,
        control,
        setValue,
        formState: { errors },
    } = useForm<CalcValues>({
        defaultValues: initState,
        mode: "onChange",
    });

    const [operator] = useWatch({ control, name: ["operator"] });

    const buttonText = `a ${opSymbols[operator] || "?"} b = c`;

    const onSubmit = (data: CalcValues) => {
        const result = getResult(data.operator, data.a, data.b);
        setValue("c", result);
    };

    return (
        <div className="row justify-content-center">
            <Form className="col col-md-6" noValidate onSubmit={handleSubmit(onSubmit)}>
                <Form.Group className="mb-2" controlId="a">
                    <Form.Label>a</Form.Label>
                    <Form.Control
                        type="number"
                        {...register("a", { required: true, valueAsNumber: true })}
                        isInvalid={!!errors.a}
                    />
                </Form.Group>
                <Form.Group className="mb-2" controlId="b">
                    <Form.Label>b</Form.Label>
                    <Form.Control
                        type="number"
                        {...register("b", { required: true, valueAsNumber: true })}
                        isInvalid={!!errors.b}
                    />
                </Form.Group>
                <Form.Group className="mb-2" controlId="operator">
                    <Form.Label>Операция</Form.Label>
                    <Form.Select required {...register("operator", { required: true })} isInvalid={!!errors.operator}>
                        <option value="1">+</option>
                        <option value="2">-</option>
                        <option value="3">*</option>
                        <option value="4">/</option>
                    </Form.Select>
                </Form.Group>
                <Form.Group className="mb-2" controlId="c">
                    <Form.Label>c</Form.Label>
                    <Form.Control type="number" readOnly {...register("c")} />
                </Form.Group>
                <Button className="d-block m-auto" type="submit">
                    {buttonText}
                </Button>
            </Form>
        </div>
    );
};
