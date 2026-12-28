import { useState } from "react";
import { Button } from "react-bootstrap";
import "./style.css";

const getClassName = (isInverse: boolean, index: number, hasHandler: boolean) => {
    const isEven = index % 2 === 0;
    const style = isInverse === isEven ? "even" : "odd";
    const pointer = hasHandler ? "myp" : "";
    return [style, pointer].join(" ");
};

export const Paragraphs = () => {
    const [count, setCount] = useState(0);
    const [hasHandler, setHasHandler] = useState(false);
    const [isInverse, setIsInverse] = useState(false);

    const handleParagraphClick = (index: number) => {
        if (hasHandler) console.debug(index);
    };

    const paragraphs = Array.from({ length: count }, (_, i) => {
        const index = i + 1;
        const classes = getClassName(isInverse, index, hasHandler);

        return (
            <p key={index} className={classes} onClick={() => handleParagraphClick(index)}>
                Paragraph #{index}
            </p>
        );
    });

    return (
        <>
            <div className="row row-cols-1 justify-content-center">
                <div className="col col-md-6 col-lg-4 col-xl-2 m-lg-0 mb-2">
                    <Button
                        className="d-block m-auto w-100"
                        onClick={() => {
                            setCount(10);
                            setHasHandler(false);
                        }}
                    >
                        Создать 1
                    </Button>
                </div>
                <div className="col col-md-6 col-lg-4 col-xl-2 m-lg-0 mb-2">
                    <Button
                        className="d-block m-auto w-100"
                        onClick={() => {
                            setCount(10);
                            setHasHandler(true);
                        }}
                    >
                        Создать 2
                    </Button>
                </div>
                <div className="col col-md-6 col-lg-4 col-xl-2 m-lg-0 mb-2">
                    <Button id="inverse" className="d-block m-auto w-100" onClick={() => setIsInverse(!isInverse)}>
                        Инвертировать
                    </Button>
                </div>
            </div>
            <div className="row justify-content-center mt-2">
                <div className="col col-md-6">{paragraphs}</div>
            </div>
        </>
    );
};
