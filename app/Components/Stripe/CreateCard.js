import { handleKeyPress } from '@/utils/generic';
import React, { useState } from 'react';

const CreateCard = () => {
    const [fname, setFname] = useState("");
    const [lname, setLname] = useState("");
    const [email, setEmail] = useState("");
    return (
        <div>
            <div className="col-md-4 col-lg-4">
                <div className="form-outline col mb-4">
                    <input
                        type="text"
                        id="fname_field"
                        className="form-control"
                        value={fname}
                        onChange={(e) => setFname(e.target.value)}
                        onKeyPress={handleKeyPress}
                    />
                </div>

                <div className="form-outline col mb-4">
                    <input
                        type="text"
                        id="lname_field"
                        className="form-control"
                        value={lname}
                        onChange={(e) => setLname(e.target.value)}
                        onKeyPress={handleKeyPress}
                    />
                </div>

                <div className="form-outline col mb-4">
                    <input
                        type="text"
                        id="email_field"
                        className="form-control"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </div>
            </div>
        </div>
    )
}

export default CreateCard