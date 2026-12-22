"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const user_schema_1 = require("./schemas/user.schema");
const crypto_1 = require("crypto");
let UsersService = class UsersService {
    userModel;
    constructor(userModel) {
        this.userModel = userModel;
    }
    create(createUserDto, auth0Id) {
        const createdUser = new this.userModel({ ...createUserDto, auth0Id });
        return createdUser.save();
    }
    async verifySelf(targetUserId, auth0Id) {
        if (!(0, mongoose_2.isValidObjectId)(targetUserId)) {
            throw new common_1.BadRequestException(`El id "${targetUserId}" no es un ObjectId válido.`);
        }
        const currentUser = await this.userModel.findOne({ auth0Id }).exec();
        if (!currentUser) {
            throw new common_1.ForbiddenException('Usuario no registrado.');
        }
        if (currentUser._id.toString() !== targetUserId) {
            throw new common_1.ForbiddenException('No tenés permiso para operar sobre otro usuario.');
        }
        return currentUser;
    }
    async findMe(auth0Id) {
        const user = await this.userModel.findOne({ auth0Id }).exec();
        if (!user)
            return null;
        return { _id: user._id };
    }
    findAll() {
        return this.userModel.find().select('-apiKey -auth0Id').exec();
    }
    async findOne(id, auth0Id) {
        await this.verifySelf(id, auth0Id);
        return this.userModel.findById(id).exec();
    }
    async update(id, updateUserDto, auth0Id) {
        await this.verifySelf(id, auth0Id);
        return this.userModel.findByIdAndUpdate(id, updateUserDto, { returnDocument: 'after' }).exec();
    }
    async remove(id, auth0Id) {
        await this.verifySelf(id, auth0Id);
        return this.userModel.findByIdAndDelete(id).exec();
    }
    async regenerateApiKey(userId, auth0Id) {
        await this.verifySelf(userId, auth0Id);
        const newApiKey = (0, crypto_1.randomUUID)();
        const updatedUser = await this.userModel.findByIdAndUpdate(userId, { apiKey: newApiKey }, { returnDocument: 'after' }).exec();
        if (!updatedUser) {
            throw new common_1.NotFoundException(`No se encontró un usuario con el id ${userId}`);
        }
        return { apiKey: updatedUser.apiKey };
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], UsersService);
//# sourceMappingURL=users.service.js.map