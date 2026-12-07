import { Multer } from "multer";
import { HUserDocument } from "../../Database/models/user.model.ts";

declare global{
    namespace Express{
        interface Request{
            user?:HUserDocument,
            multer:Multer
        }
    }
}