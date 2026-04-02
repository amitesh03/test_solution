import styled from "styled-components";

const StakeCountWrapper = styled.div`
margin-bottom: 20px;
    .error_message {
        position: relative;
        display: inline-flex;
        width: 100%;
        justify-content: center;
        align-items: center;
        p{
            position: relative;
            width: 100%;
            float: right;
            font-size: 12px;
            color: red;
            margin: 0 0 0 calc(15px + 70%);
        }
    }
    .miner-container {
        position: relative;
        display: inline-flex;
        width: 100%;
        justify-content: center;
        align-items: center;
        .tooltip_header_text {
            padding-left: 15px;
            width: 70%;
            font-size: 19px;
            display: flex;
            text-align: center;
            align-items: center;
            h3{
                margin-right: 5px;
            }
            .tooltip{
                justify-content: center;
                align-items: center;
                text-align:center;
            }
        }
        .count_input {
            width: 20%;
            height: 38px;
            padding: 0 10px;
            border: 1px solid #FE9C01;
            border-radius: 5px 0 0 5px;
            outline: none;
            font-size: 16px;
            background-color: rgba(0, 0, 0, 0.3);
            color: #fff;
            transition: border-color 0.3s ease;
            box-sizing: border-box;
        }

        .count_input:focus {
            border-color: #f4b940;
        }

        .count_input::-webkit-inner-spin-button,
        .count_input::-webkit-outer-spin-button {
            -webkit-appearance: none;
            margin: 0;
        }
        .count_input[type=number] {
            -moz-appearance: textfield;
        }

        .max_button {
            width: 60px;
            height: 38px;
            padding: 0;
            background-color: #BA3505;
            border: 1px solid #FE9C01;
            border-left: none;
            border-radius: 0 5px 5px 0;
            font-weight: bold;
            font-size: 13px;
            color: white;
            cursor: pointer;
            transition: background-color 0.2s ease;
            box-sizing: border-box;
        }

        .max_button:hover {
            background-color: #d44006;
        }

    }
`;

export default StakeCountWrapper;
